#!/usr/bin/env node
// Saves a Claude Doc export into an article's folder, then says what is left to do in it.
//
// Usage: node snapshot.mjs <export> [<article folder>] [--doc <link or id>] [--as workbook|article]
//        [--with <export>]...
//
// <export> is where the markdown export landed: the .md itself, a file holding the connector's
// result, or the session's transcript (.jsonl, or the folder of transcripts, read newest first).
// The base64 is decoded from there because a model that retypes it gets it wrong. A transcript can
// hold exports of several docs, so it needs `--doc`; the last export of that doc wins.
// One doc has a workbook tab and a Draft tab, and an export is named "<doc> – <tab>.md": the article
// is read from the Draft tab only, and the workbook never is.
// A workbook in chapters has one export per tab: the last one of each is joined, the dashboard first,
// then the chapters in order,
// then Claude's material. Exports in several files? Give the others with --with <export>. The
// navigation bar on top of each tab, and the title and contents of the material, are not saved.
// A workbook saved before gives its review codes to each passage whose text is still the same.
// With a folder it writes <as>.md, plus data/prompt-<letter>.json for each filled paste zone of a
// workbook. With none it only reports. Then it says the level, how many rules to publish are left and
// the next step, the same as numbers.mjs: save the workbook first, then the Draft tab. Exit 0 when it holds, 1 when
// a paste zone is not valid JSON (nothing is written), 2 when there is no export to read. Node only,
// no dependencies.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { articleNumbers, readArticle, Unreadable } from "./article.mjs";
import { carryCodes } from "./authorship.mjs";
import { countWords, shown } from "./length.mjs";
import { nextLine, repair } from "./next.mjs";
import {
  chapterOf,
  isMaterial,
  parseWorkbook,
  PASS_MARK,
  SECTIONS,
  withoutBar,
  withoutHead,
} from "./workbook.mjs";

/** @param {string} message @returns {never} */
function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(2);
}

function options() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        doc: { type: "string" },
        as: { type: "string", default: "workbook" },
        with: { type: "string", multiple: true, default: [] },
      },
    });
  } catch (error) {
    return stop(/** @type {Error} */ (error).message);
  }
}

/** Whether a result's fields name the Draft tab; undefined when they name no file. @param {string} about */
function isDraft(about) {
  const name = /"name\\*":\s*\\*"(.*?)\\*",\s*\\*"mime/.exec(about)?.[1];
  return name === undefined ? undefined : /(?:–|\\u2013) Draft\.md$/i.test(name);
}

const isDashboard = (/** @type {string} */ text) =>
  !isMaterial(text) &&
  (text.split(/\r?\n/).includes(`## ${SECTIONS[0]}`) || parseWorkbook(text).chapters !== undefined);

/**
 * The markdown exports of the tabs asked for in a text, escaped or not, the last one first.
 * @param {string} text @param {boolean} draft @param {string} [doc]
 */
function* exported(text, draft, doc) {
  const parts = text.split(/bytes_b64\\*":\s*\\*"/);
  for (let at = parts.length - 1; at > 0; at--) {
    const before = parts[at - 1];
    const about = before.slice(Math.max(0, before.lastIndexOf("verdict")));
    const base64 = /^[A-Za-z0-9+/=]*/.exec(parts[at])?.[0] ?? "";
    // The doc's own id follows the bytes; stop at the next result, which may be another doc's.
    const after = parts[at].slice(base64.length).split("verdict")[0];
    if (!/format\\*":\s*\\*"markdown/.test(about) || (doc && !after.includes(doc))) continue;
    if ((isDraft(about) ?? draft) !== draft) continue;
    const bytes = Buffer.from(base64, "base64");
    const size = Number(/"bytes\\*":\s*(\d+)/.exec(about)?.[1]);
    if (bytes.length !== size) {
      stop(
        `the export is cut short: ${bytes.length} of ${size} bytes → give the full result's file`,
      );
    }
    yield bytes.toString("utf8");
  }
}

/** Every export a path holds, the last one first. @param {string} path @param {boolean} draft @param {string} [doc] @returns {Generator<string, void, void>} */
function* found(path, draft, doc) {
  if (!existsSync(path)) stop(`${path} does not exist`);
  const folder = statSync(path).isDirectory();
  if (path.endsWith(".md") && !folder) {
    yield readFileSync(path, "utf8");
    return;
  }
  if (!doc && (folder || path.endsWith(".jsonl"))) {
    stop("a transcript can hold several docs → add --doc <link>");
  }
  const files = folder
    ? readdirSync(path, { recursive: true, encoding: "utf8" })
        .filter((name) => name.endsWith(".jsonl"))
        .map((name) => join(path, name))
        .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
    : [path];
  for (const file of files) yield* exported(readFileSync(file, "utf8"), draft, doc);
}

/** The article, or the workbook with its chapters. @param {string[]} paths @param {boolean} draft @param {string} [doc] */
function markdown(paths, draft, doc) {
  /** @type {string | undefined} */
  let main;
  /** @type {Map<number, string>} */
  const chapters = new Map();
  /** @type {string | undefined} */
  let material;
  /** The chapters the dashboard lists and no export holds yet. */
  const missing = () => {
    const listed = parseWorkbook(main ?? "").chapters;
    return [
      ...(listed?.missing ?? []).filter((at) => !chapters.has(at)).map((at) => `chapter ${at}`),
      ...(listed && !listed.material && material === undefined ? ["the Material for Claude"] : []),
    ];
  };
  search: for (const path of paths) {
    for (const raw of found(path, draft, doc)) {
      const text = withoutBar(raw);
      const chapter = draft || isDashboard(text) ? undefined : chapterOf(text);
      if (!draft && isMaterial(text)) material ??= withoutHead(text);
      else if (chapter === undefined) main ??= text;
      else if (!chapters.has(chapter)) chapters.set(chapter, text);
      if (main !== undefined && (draft || !missing().length)) break search;
    }
  }
  if (main === undefined) {
    const tab = draft ? "Draft" : chapters.size || material ? "Workbook" : "workbook";
    return stop(
      `no markdown export of the ${tab} tab${doc ? ` of ${doc}` : ""} in ${paths.join(", ")} → export that tab first`,
    );
  }
  const left = draft ? [] : missing();
  if (left.length) {
    stop(`no export of ${left.join(", ")} → export every tab, then run again`);
  }
  const listed = draft ? undefined : parseWorkbook(main).chapters;
  if (!listed || (!listed.missing.length && listed.material)) return main;
  const tabs = [main, ...listed.missing.map((at) => chapters.get(at) ?? "")];
  if (!listed.material && material) tabs.push(material);
  return `${tabs.map((tab) => tab.trimEnd()).join("\n\n")}\n`;
}

const { values, positionals } = options();
const [source, folder] = positionals;
if (!source)
  stop(
    "usage: snapshot.mjs <export> [<article folder>] [--doc <link>] [--as article] [--with <export>]",
  );
if (values.as !== "workbook" && values.as !== "article") stop("--as is workbook or article");

const id = values.doc
  ?.replace(/[?#].*$/, "")
  .replace(/\/$/, "")
  .split("/")
  .pop();
const fresh = markdown([source, ...values.with], values.as === "article", id);
const before = folder ? join(folder, "workbook.md") : "";
// The doc does not show the codes of their OKs, so an export has lost them.
const text =
  values.as === "workbook" && before && existsSync(before)
    ? carryCodes(fresh, readFileSync(before, "utf8"))
    : fresh;
if (
  values.as === "article" &&
  (isDashboard(text) || isMaterial(text) || chapterOf(text) !== undefined)
) {
  stop("this export is the workbook, not the article → export the Draft tab");
}
const workbook = parseWorkbook(values.as === "workbook" ? text : "");
const { quests, zones, layout } = workbook;

const invalid = zones.filter((zone) => zone.state === "invalid");
if (invalid.length) {
  for (const { prompt, error } of invalid) console.error(`✗ Prompt ${prompt}: ${error}`);
  console.error("Nothing was saved → paste the whole JSON output again, then export again");
  process.exit(1);
}

/** @param {string} name @param {string} content */
function save(name, content) {
  if (!folder) return;
  const path = join(folder, name);
  writeFileSync(path, content);
  console.info(`✓ saved ${path}`);
}

/** Prints where the article stands, or the line that keeps its numbers from being read. */
async function numbers() {
  try {
    const { at, level, publish, warnings, next } = await (folder
      ? readArticle(folder)
      : articleNumbers(text));
    if (folder) {
      const left = publish.missing.length;
      console.info(`Where: ${at}`);
      console.info(`Level: ${level.line}`);
      console.info(`Ready to publish: ${left ? `no, rules left: ${left}` : "yes"}`);
      for (const warning of warnings.filter((one) => !one.startsWith("layout"))) {
        console.info(`! ${warning}`);
      }
    }
    console.info(nextLine(next));
  } catch (error) {
    if (!(error instanceof Unreadable)) throw error;
    console.info(`! numbers: ${error.message}`);
    console.info(nextLine(repair(error.message)));
  }
}

const filled = zones.filter((zone) => zone.state === "filled");
if (folder) mkdirSync(filled.length ? join(folder, "data") : folder, { recursive: true });
save(`${values.as}.md`, text);
for (const { prompt, json } of filled) {
  save(join("data", `prompt-${prompt.toLowerCase()}.json`), `${JSON.stringify(json, null, 2)}\n`);
}

if (values.as === "workbook") {
  for (const problem of layout) console.info(`! layout: ${problem}`);
  // A later chapter is not open yet: nothing in it is to fill.
  const { open = Infinity } = workbook.chapters ?? {};
  const boxes = quests
    .filter(({ filled, chapter = 0 }) => !filled && chapter <= open)
    .map((quest) => quest.name);
  const empty = zones
    .filter(({ state, chapter = 0 }) => state === "empty" && chapter <= open)
    .map((zone) => `Prompt ${zone.prompt}`);
  console.info(`Boxes to fill: ${boxes.join(", ") || "none"}`);
  console.info(`Paste zones to fill: ${empty.join(", ") || "none"}`);
  /** @param {string} label @param {string} state */
  const list = (label, state) => {
    const found = quests.filter((quest) => quest.review === state);
    const names = found.map(({ name, note }) => (note ? `${name} (${note})` : name));
    if (names.length) console.info(`${label}: ${names.join(", ")}`);
  };
  list("Not OK", "Not OK");
  list("Not reviewed yet", "To review");
  const lost = quests.filter(
    ({ grade, review, estimate }) =>
      grade !== undefined && review === "OK" && estimate === undefined,
  );
  if (lost.length) {
    const names = lost.map(({ name }) => name).join(", ");
    console.info(
      `! grade: no estimate beside the OK of ${names} → counted as ${PASS_MARK} at least`,
    );
  }
} else {
  console.info(`Words: ${shown(countWords(text))}`);
}
if (folder || values.as === "workbook") await numbers();
