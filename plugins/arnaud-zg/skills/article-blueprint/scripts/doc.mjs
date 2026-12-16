// Reads what the Claude Docs connector answered, so that a script can build the next call from the
// real ids instead of a model copying them. A read is found where the host saved it: the file of a
// large result, or the session's transcripts. What each call needs is in connector.md.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * @typedef {{ tag: string, attrs: Record<string, string>, id?: string, children: (Node | string)[] }} Node
 * @typedef {{ id: string, name: string, body: string }} Tab `body` is the id that edits take.
 * @typedef {{ node: string, rev: number, blocks: Node[] }} View A tab read whole.
 * @typedef {{ id: string, tabs: Tab[], views: View[], menus: string[][] }} Doc The newest view of each tab, and the options of each dropdown read.
 */

/** The message says what to read first. */
export class NotRead extends Error {}

/** @type {Record<string, string>} */
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
/** @param {string} text */
const decode = (text) =>
  text.replace(/&(?:#(\d+)|(amp|lt|gt|quot|apos));/g, (_, code, name) =>
    name ? ENTITIES[name] : String.fromCodePoint(Number(code)),
  );

const TOKEN =
  /<!\[CDATA\[([^]*?)\]\]>|<(\/?)([a-zA-Z]+)((?:\s+[\w-]+=(?:'[^']*'|"[^"]*"))*)\s*(\/?)>|([^<]+)/g;

/** The connector's xml, with every id in full: a read prints only the first of a session that way. @param {string} xml @returns {Node} */
export function parseXml(xml) {
  /** @type {Node} */
  const root = { tag: "root", attrs: {}, children: [] };
  const open = [root];
  let session = "";
  for (const [, cdata, closing, tag, list, alone, text] of xml.matchAll(TOKEN)) {
    const parent = open[open.length - 1];
    if (cdata !== undefined) parent.children.push(cdata);
    else if (text !== undefined) parent.children.push(decode(text));
    else if (closing) open.pop();
    else {
      /** @type {Record<string, string>} */
      const attrs = {};
      for (const [, name, one, two] of list.matchAll(/([\w-]+)=(?:'([^']*)'|"([^"]*)")/g)) {
        attrs[name] = decode(one ?? two);
      }
      if (attrs.id && !attrs.id.startsWith(".")) session = attrs.id.replace(/\.[^.]*$/, "");
      const id = attrs.id?.startsWith(".") ? session + attrs.id : attrs.id;
      /** @type {Node} */
      const node = { tag, attrs, id, children: [] };
      parent.children.push(node);
      if (!alone) open.push(node);
    }
  }
  return root;
}

/** What a reader sees. @param {Node | string} node @returns {string} */
export const textOf = (node) =>
  typeof node === "string" ? node : (node.attrs.label ?? node.children.map(textOf).join(""));

/** Every element with one of these tags, in order. @param {Node[]} nodes @param {string} tag @returns {Node[]} */
export const all = (nodes, tag) =>
  nodes.flatMap((node) => [
    ...(node.tag === tag ? [node] : []),
    ...all(
      node.children.filter((child) => typeof child !== "string"),
      tag,
    ),
  ]);

/** The JSON object that starts a text, whatever follows it. @param {string} text */
function leading(text) {
  let depth = 0;
  let quoted = false;
  for (let at = 0; at < text.length; at++) {
    const mark = text[at];
    if (quoted) {
      if (mark === "\\") at++;
      else if (mark === '"') quoted = false;
    } else if (mark === '"') quoted = true;
    else if (mark === "{") depth++;
    else if (mark === "}" && !--depth) return text.slice(0, at + 1);
  }
  return "";
}

/** Every text a value holds. @param {unknown} value @returns {string[]} */
const strings = (value) =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(strings)
      : [];

/** @param {string} text @returns {unknown} */
function parsed(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The connector's answers in a file, the oldest first. @param {string} path @param {string} id */
function* answers(path, id) {
  const raw = readFileSync(path, "utf8");
  if (!raw.includes(id) || !raw.includes("verdict")) return;
  const values = path.endsWith(".jsonl")
    ? raw.split("\n").map((line) => (line.includes("verdict") ? parsed(line) : undefined))
    : [parsed(raw) ?? raw];
  for (const value of values) {
    // A whole answer, or the text that holds it.
    if (value && typeof value === "object" && "verdict" in value) yield value;
    for (const text of strings(value)) {
      const start = text.indexOf('{"verdict"');
      const answer = start < 0 ? undefined : parsed(leading(text.slice(start)));
      if (answer) yield answer;
    }
  }
}

/** @param {string} path */
function files(path) {
  if (!existsSync(path)) throw new NotRead(`${path} does not exist`);
  if (!statSync(path).isDirectory()) return [path];
  // The folder of a session also holds its subagents' transcripts and its large results.
  return readdirSync(path, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.(?:jsonl|json|txt)$/.test(name))
    .map((name) => join(path, name))
    .sort((one, other) => statSync(one).mtimeMs - statSync(other).mtimeMs);
}

/** @param {string} link */
const idOf = (link) =>
  link
    .replace(/[?#].*$/, "")
    .replace(/\/$/, "")
    .split("/")
    .pop() ?? "";

/**
 * The doc, from its own read and from the views of its tabs. `link` is needed when the paths can hold
 * several docs.
 * @param {string[]} paths @param {string} [link] @returns {Doc}
 */
export function readDoc(paths, link) {
  const list = paths.flatMap(files);
  if (!link && (list.length > paths.length || list.some((path) => path.endsWith(".jsonl")))) {
    throw new NotRead("a transcript can hold several docs → add --doc <link>");
  }
  /** @type {Map<string, View>} */
  const views = new Map();
  /** @type {string[][]} */
  const menus = [];
  /** @type {Omit<Doc, "views" | "menus"> | undefined} */
  let doc;
  for (const path of list) {
    for (const answer of answers(path, link ? idOf(link) : "")) {
      const { value, files: tabs, data, frame } = /** @type {any} */ (answer);
      if (link && !JSON.stringify(frame ?? {}).includes(idOf(link))) continue;
      if (Array.isArray(tabs) && value?.tabs && frame?.slug) {
        doc = {
          id: frame.slug,
          tabs: tabs.map((/** @type {any} */ file) => ({
            id: file.id,
            name: value.tabs[file.id]?.name ?? file.name,
            body: file.content?.id,
          })),
        };
      }
      if (Array.isArray(value?.options)) {
        /** @type {{ name: string, order?: number }[]} */
        const options = value.options;
        const sorted = [...options].sort((one, other) => (one.order ?? 0) - (other.order ?? 0));
        menus.push(sorted.map((one) => one.name));
      }
      // Only a whole tab: an outline or a later delta has gaps.
      if (typeof data?.xml !== "string" || data.complete !== true || /<gap\b/.test(data.xml)) {
        continue;
      }
      const [top] = parseXml(data.xml).children;
      if (typeof top === "string" || top?.tag !== "doc" || !top.attrs.node) continue;
      const blocks = /** @type {Node[]} */ (top.children.filter((one) => typeof one !== "string"));
      const known = views.get(top.attrs.node);
      const rev = Number(data.rev);
      // A later read of one table only is no whole tab.
      if (!known || (rev >= known.rev && blocks.length * 2 > known.blocks.length)) {
        views.set(top.attrs.node, { node: top.attrs.node, rev, blocks });
      }
    }
  }
  if (!doc) throw new NotRead("no read of the doc itself → read it first, to list its tabs");
  return { ...doc, views: [...views.values()], menus };
}

/** The whole argument of the connector's `batch`: one member per tab. @param {string} doc @param {Record<string, unknown>[]} members */
export const batchOf = (doc, members) => ({
  container: { kind: "project", id: doc },
  batch: members,
});

/** @param {string} body @param {Record<string, unknown>[]} ops */
export const edit = (body, ops) => ({
  verb: "update",
  ref: { object: "node", id: body },
  engine: "prose",
  payload: { ops },
});

/** New content, as plain text or as markdown. @param {string} content @param {"text" | "markdown"} [as] */
export const content = (content, as = "text") => ({ as, from: { kind: "inline", content } });
