// The rules a Diataxis docs set is held to, as pure functions over its pages.
//
//   indexed     every page can be reached from the index by following links
//   resolves    every relative link and heading anchor a page points at exists
//               and opens a page, never a folder listing
//   framed      every page but the index links back to the index, or to its section's README,
//               near its top
//   superseded  an ADR that says "Superseded by X" is pointed back at by X
//   generated   a "Generated from `source`" header names a source that exists
//   small       every page fits in 300 lines
//   banned      no page holds a string the project bans (only when some are given)
//   examples    every reference and how-to page links an example file, and a test runs each one
//   titled      a quadrant page is titled as the links to it name it: "# 🚀 Tutorial"
//   listed      a how-to.md with two tasks or more lists every one at its top, in order
//   entry       a project's README holds the "📚 Documentation" block, linking every quadrant page
//               at the repository's own address (only when the README is given)
//
// A docs set is a map of each Markdown page's path inside the docs folder to its text. Nothing
// here reads the disk: `check-docs.mjs` does, and calls `inspectDocs`.

import { posix } from "node:path";

/** @typedef {Map<string, string>} Docs */
/** @typedef {"indexed" | "resolves" | "framed" | "superseded" | "generated" | "small" | "banned" | "examples" | "titled" | "listed" | "entry"} Rule */
/**
 * @typedef {object} Finding
 * @property {Rule} rule
 * @property {string} file the page's path inside the docs folder
 * @property {number} line
 * @property {string} message
 * @property {string} fix
 */
/**
 * @typedef {object} Options
 * @property {string} [index] the index page, `README.md` when left out
 * @property {(path: string) => boolean} [exists] whether a path outside the pages exists: a
 *   file that is not Markdown, a folder, or anything outside the docs folder (`../x`)
 * @property {(path: string) => boolean} [isFolder] whether a path outside the pages is a folder
 * @property {(path: string) => string | null} [readOutside] a Markdown page outside the docs
 *   folder, to look up its anchors; null when it cannot be read
 * @property {(source: string) => boolean} [sourceExists] whether a generated page's source
 *   exists, as written in its header (from the project root)
 * @property {string[]} [banned] strings no page may hold outside code
 * @property {(path: string) => boolean} [isExample] whether a linked path is inside the
 *   project's examples folder; the examples rule runs only when this is given
 * @property {(path: string) => boolean} [isTested] whether some test of the project names the
 *   example at that path; which tests, and how, is the project's choice
 * @property {Entry} [entry] the project's README, to check its "📚 Documentation" block
 */
/**
 * @typedef {object} Entry
 * @property {string} file the README's path, as findings name it
 * @property {string} text the README's text
 * @property {string} [folder] the docs folder's path among the pages, such as `kit/`; empty when
 *   the pages sit at the top
 * @property {string} url where the docs folder lives on the host, such as
 *   `https://github.com/owner/repo/blob/main/docs/kit/`; any branch in its place is accepted
 * @property {string} [changelog] where the changelog beside the README lives on the host, when it
 *   has one, such as `https://github.com/owner/repo/blob/main/packages/kit/CHANGELOG.md`
 */
/** @typedef {(rule: Rule, file: string, line: number, message: string, fix: string) => void} Add */

export const RULES = /** @type {const} */ ([
  "indexed",
  "resolves",
  "framed",
  "superseded",
  "generated",
  "small",
  "banned",
  "examples",
  "titled",
  "listed",
  "entry",
]);
export const LIMITS = { page: 300, frame: 10 };

const LINK = /!?\[[^\]\n]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const SUPERSEDED = /superseded by\b[^\n]*?\]\(\s*<?([^)\s>]+)>?/gi;
const GENERATED = /^>?\s*_?generated\b[^\n]*?\bfrom\s+`([^`]+)`/gim;
const GRAVESTONE = /^#\s+.*\(moved\)\s*$/m;
const TREE = /^https?:\/\/github\.com\/[^/]+\/[^/]+\/tree\//i;

/** @param {string} text @param {number} index */
const lineOf = (text, index) => text.slice(0, index).split("\n").length;

/** The text with every character but line breaks blanked, so lines keep their numbers. */
const blank = (/** @type {string} */ text) => text.replace(/[^\n]/g, " ");

/** The text with its code blocks and comments blanked, so an example or a note is not read. */
const unfenced = (/** @type {string} */ text) =>
  text.replace(/^(```|~~~)[\s\S]*?^\1|<!--[\s\S]*?-->/gm, (block) => blank(block));

/** The text with its code blocks and inline code blanked, so an example is never read. */
const readable = (/** @type {string} */ text) => unfenced(text).replace(/`[^`\n]*`/g, blank);

/** A page kept at its old path only to say where it went: exempt from the index and frame. */
export const isGravestone = (/** @type {string} */ text) => GRAVESTONE.test(text);

/** A heading's anchor as GitHub writes it (github-slugger): lowercase, punctuation dropped. */
export function slugOf(/** @type {string} */ heading) {
  return heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");
}

/** Every anchor a page offers, with GitHub's `-1`, `-2` for headings that repeat. */
export function anchorsOf(/** @type {string} */ text) {
  /** @type {Map<string, number>} */
  const seen = new Map();
  const anchors = new Set();
  for (const match of unfenced(text).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const slug = slugOf(match[1] ?? "");
    const count = seen.get(slug) ?? 0;
    anchors.add(count === 0 ? slug : `${slug}-${String(count)}`);
    seen.set(slug, count + 1);
  }
  return anchors;
}

/**
 * Every relative link on a page, with where it points inside the docs folder.
 * @param {string} file @param {string} text
 */
function linksOf(file, text) {
  return [...readable(text).matchAll(LINK)].flatMap((match) => {
    const written = match[1] ?? "";
    if (/^[a-z][\w+.-]*:|^\/|^\$\{|^<|^\{/i.test(written)) return [];
    const [pathPart = "", anchor = ""] = written.split("#");
    let decoded = pathPart;
    try {
      decoded = decodeURI(pathPart);
    } catch {
      // A malformed escape is checked as written.
    }
    const target = pathPart ? posix.normalize(posix.join(posix.dirname(file), decoded)) : file;
    return [{ index: match.index, written: pathPart, anchor, target }];
  });
}

/** The page a link to `target` opens: the page itself, or a folder's README.md. */
function pageAt(/** @type {Docs} */ docs, /** @type {string} */ target) {
  const folder = target.replace(/\/$/, "");
  if (docs.has(folder)) return folder;
  const readme = folder === "." ? "README.md" : `${folder}/README.md`;
  return docs.has(readme) ? readme : null;
}

/** @param {Docs} docs @param {Add} add @param {Options} options */
function resolves(docs, add, options) {
  const { exists = () => false, readOutside = () => null, isFolder = () => false } = options;
  for (const [file, text] of docs) {
    const listing = (/** @type {number} */ index, /** @type {string} */ written, fix = "") =>
      add(
        "resolves",
        file,
        lineOf(text, index),
        `${written} opens a folder listing`,
        fix || "link the page itself, or the file to read first",
      );
    for (const match of readable(text).matchAll(LINK)) {
      const written = match[1] ?? "";
      if (TREE.test(written)) listing(match.index, written);
    }
    for (const link of linksOf(file, text)) {
      const page = pageAt(docs, link.target);
      const missing = (/** @type {string} */ message) =>
        add(
          "resolves",
          file,
          lineOf(text, link.index),
          message,
          "point at where it lives now, or remove the link",
        );
      if (page === null && !exists(link.target)) {
        missing(`${link.written} does not exist`);
        continue;
      }
      if (link.written && page !== null && page !== link.target) {
        listing(link.index, link.written, `link ${posix.relative(posix.dirname(file), page)}`);
        continue;
      }
      if (page === null && isFolder(link.target)) {
        listing(link.index, link.written);
        continue;
      }
      if (!link.anchor) continue;
      const target =
        page === null
          ? link.target.endsWith(".md")
            ? readOutside(link.target)
            : null
          : (docs.get(page) ?? null);
      if (target === null) continue;
      let anchor = link.anchor;
      try {
        anchor = decodeURIComponent(anchor);
      } catch {
        // Checked as written.
      }
      if (!anchorsOf(target).has(anchor.toLowerCase())) {
        missing(`${link.written || file} has no heading #${link.anchor}`);
      }
    }
  }
}

/** @param {Docs} docs @param {string} index @param {Add} add */
function indexed(docs, index, add) {
  const reached = new Set([index]);
  const queue = [index];
  for (let page = queue.shift(); page !== undefined; page = queue.shift()) {
    for (const link of linksOf(page, docs.get(page) ?? "")) {
      const next = pageAt(docs, link.target);
      if (next !== null && !reached.has(next)) {
        reached.add(next);
        queue.push(next);
      }
    }
  }
  for (const [file, text] of docs) {
    if (reached.has(file) || isGravestone(text)) continue;
    add(
      "indexed",
      file,
      1,
      `${file} cannot be reached from ${index}`,
      `add a row for it to ${index}, or to a page ${index} links to`,
    );
  }
}

/** Whether `page` is the README.md of a folder holding `file`: a nested docs set's own index. */
function isSectionIndexOf(/** @type {string} */ page, /** @type {string} */ file) {
  if (page === file || posix.basename(page) !== "README.md") return false;
  const folder = posix.dirname(page);
  return folder === "." || file.startsWith(`${folder}/`);
}

/** @param {Docs} docs @param {string} index @param {Add} add */
function framed(docs, index, add) {
  for (const [file, text] of docs) {
    if (file === index || isGravestone(text)) continue;
    const top = text.split("\n").slice(0, LIMITS.frame).join("\n");
    const home = linksOf(file, top).some((link) => {
      const target = pageAt(docs, link.target);
      return target === index || (target !== null && isSectionIndexOf(target, file));
    });
    if (home) continue;
    add(
      "framed",
      file,
      1,
      `${file} has no link to ${index}, or to a README.md above it, in its first ${String(LIMITS.frame)} lines`,
      "open the page with the breadcrumb from the templates, current page in bold",
    );
  }
}

/** @param {Docs} docs @param {Add} add */
function superseded(docs, add) {
  for (const [file, text] of docs) {
    for (const match of readable(text).matchAll(SUPERSEDED)) {
      const written = (match[1] ?? "").split("#")[0] ?? "";
      const newer = pageAt(docs, posix.normalize(posix.join(posix.dirname(file), written)));
      if (newer === null) continue;
      const back = linksOf(newer, docs.get(newer) ?? "").some((link) => link.target === file);
      if (back) continue;
      add(
        "superseded",
        file,
        lineOf(text, match.index),
        `${file} is superseded by ${newer}, which never links back`,
        `add "Supersedes [${posix.basename(file)}](…)" to the status of ${newer}`,
      );
    }
  }
}

/** @param {Docs} docs @param {Add} add @param {Options} options */
function generated(docs, add, options) {
  const { sourceExists = () => true } = options;
  for (const [file, text] of docs) {
    for (const match of unfenced(text).matchAll(GENERATED)) {
      const source = match[1] ?? "";
      if (sourceExists(source)) continue;
      add(
        "generated",
        file,
        lineOf(text, match.index),
        `${file} says it is generated from ${source}, which does not exist`,
        "name the source it is generated from now, or regenerate the page",
      );
    }
  }
}

/** @param {Docs} docs @param {Add} add */
function small(docs, add) {
  for (const [file, text] of docs) {
    const count = text.replace(/\n$/, "").split("\n").length;
    if (count <= LIMITS.page) continue;
    add(
      "small",
      file,
      LIMITS.page + 1,
      `${file} is ${String(count)} lines, over ${String(LIMITS.page)}`,
      "split it by reader need: each part goes to the quadrant it belongs to",
    );
  }
}

/** @param {Docs} docs @param {Add} add @param {string[]} words */
function banned(docs, add, words) {
  for (const [file, text] of docs) {
    const prose = readable(text);
    for (const word of words.filter(Boolean)) {
      for (let at = prose.indexOf(word); at !== -1; at = prose.indexOf(word, at + word.length)) {
        add(
          "banned",
          file,
          lineOf(text, at),
          `${file} holds "${word}", which this project bans`,
          "rewrite the sentence without it",
        );
      }
    }
  }
}

/** A page a reader works from: a reference or a how-to, by its file name. */
const needsExample = (/** @type {string} */ file) =>
  /(^|[/-])(reference|how-to)[^/]*\.md$/.test(file);

/** @param {Docs} docs @param {Add} add @param {Options} options */
function examples(docs, add, options) {
  const { isExample, isTested = () => false } = options;
  if (!isExample) return;
  for (const [file, text] of docs) {
    if (isGravestone(text)) continue;
    const linked = linksOf(file, text).filter((link) => isExample(link.target));
    if (needsExample(file) && linked.length === 0) {
      add(
        "examples",
        file,
        1,
        `${file} shows no example file`,
        "link an example from the examples folder that a test runs, instead of a pasted snippet",
      );
    }
    for (const link of linked) {
      if (isTested(link.target)) continue;
      add(
        "examples",
        file,
        lineOf(text, link.index),
        `${link.written} is not run by any test`,
        "import or run it from a test, so the example breaks when the code does",
      );
    }
  }
}

/** Each quadrant page by its file name, with the one title every link to it uses. */
/** The README block's row for the changelog, after the four quadrants. */
export const CHANGELOG = "📜 Changelog";

export const QUADRANTS = /** @type {const} */ ([
  ["tutorial.md", "🚀 Tutorial"],
  ["how-to.md", "🛠️ How-to guides"],
  ["reference.md", "📖 Reference"],
  ["explanation.md", "💡 Explanation"],
]);

/** A page's first `# ` heading and where it starts, outside code; null when it has none. */
function titleOf(/** @type {string} */ text) {
  const match = /^#\s+(.+?)\s*#*\s*$/m.exec(unfenced(text));
  return match ? { title: match[1] ?? "", index: match.index } : null;
}

/** @param {Docs} docs @param {Add} add */
function titled(docs, add) {
  for (const [file, text] of docs) {
    const title = QUADRANTS.find(([name]) => posix.basename(file) === name)?.[1];
    const found = title ? titleOf(text) : null;
    if (!title || isGravestone(text) || found?.title === title) continue;
    add(
      "titled",
      file,
      found ? lineOf(text, found.index) : 1,
      `${file} is titled "${found?.title ?? ""}", not "${title}" as every link to it says`,
      `title it "# ${title}", and say what the page covers in the line under it`,
    );
  }
}

// Sections that close a how-to page rather than hold a task.
const CLOSING = /^(examples?|next( steps)?|see also|related)$/i;

/** @param {Docs} docs @param {Add} add */
function listed(docs, add) {
  for (const [file, text] of docs) {
    if (posix.basename(file) !== "how-to.md" || isGravestone(text)) continue;
    const plain = unfenced(text);
    const tasks = [...plain.matchAll(/^##\s+(.+?)\s*#*\s*$/gm)]
      .map((match) => ({ heading: match[1] ?? "", index: match.index }))
      .filter(({ heading }) => !CLOSING.test(heading.replace(/[*_`]/g, "").trim()));
    const first = tasks[0];
    if (tasks.length < 2 || first === undefined) continue;
    const top = plain.slice(0, first.index);
    const linked = [...top.matchAll(/\]\(\s*#([^)\s]+)\s*\)/g)].map((match) => match[1] ?? "");
    const wanted = tasks.map(({ heading }) => slugOf(heading));
    const order = linked.filter((slug) => wanted.includes(slug));
    if (order.join("\n") === wanted.join("\n")) continue;
    const missing = wanted.filter((slug) => !linked.includes(slug));
    add(
      "listed",
      file,
      lineOf(text, first.index),
      missing.length > 0
        ? `${file} holds ${String(tasks.length)} tasks; its list at the top misses #${missing.join(", #")}`
        : `${file} lists its tasks out of the order of its sections`,
      `open the page with this list, in the order of the sections:\n${tasks
        .map(
          ({ heading }) =>
            `    - [${heading.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")}](#${slugOf(heading)})`,
        )
        .join("\n")}`,
    );
  }
}

/** The address of a page in a README's block, any branch: `…/blob/<branch>/<folder>/<page>`. */
const onBranch = (/** @type {string} */ url) => url.replace(/\/blob\/[^/]+\//, "/blob/*/");

/** @param {Docs} docs @param {Add} add @param {Entry | undefined} entry */
function entryBlock(docs, add, entry) {
  if (!entry) return;
  const { file, text, url, folder = "", changelog } = entry;
  const plain = unfenced(text);
  const heading = /^##\s+📚 Documentation\s*$/m.exec(plain);
  const pages = QUADRANTS.filter(([name]) => docs.has(`${folder}${name}`));
  if (heading === null) {
    add(
      "entry",
      file,
      1,
      `${file} has no "## 📚 Documentation" block`,
      "copy the block of create.md step 11 into it, with the docs folder's address",
    );
    return;
  }
  const end = plain.slice(heading.index + heading[0].length).search(/^##?\s/m);
  const block = plain.slice(
    heading.index,
    end === -1 ? undefined : heading.index + heading[0].length + end,
  );
  const links = [...block.matchAll(LINK)].map((match) => ({
    label: /^!?\[([^\]]*)\]/.exec(match[0])?.[1] ?? "",
    to: match[1] ?? "",
    index: heading.index + match.index,
  }));
  // A changelog beside the README is a row too: what changed is the question after "how".
  const rows = [
    ...pages.map(([name, title]) => ({
      name,
      title,
      at: `${url.replace(/\/?$/, "/")}${name}`,
    })),
    ...(changelog ? [{ name: "CHANGELOG.md", title: CHANGELOG, at: changelog }] : []),
  ];
  for (const { name, title, at } of rows) {
    const want = onBranch(at);
    const label = title.split(" ").slice(1).join(" ");
    const found = links.find((link) => onBranch(link.to) === want);
    if (
      found &&
      found.label === label &&
      block.includes(`${title.split(" ")[0] ?? ""} [${label}](`)
    )
      continue;
    const near = links.find((link) => link.to.endsWith(`/${name}`) || link.label === label);
    add(
      "entry",
      file,
      lineOf(text, near?.index ?? heading.index),
      near && onBranch(near.to) !== want
        ? `${near.to} is not where ${name} lives: ${want.replace("/*/", "/main/")}`
        : `the "📚 Documentation" block of ${file} has no "${title}" link to ${name}`,
      "copy the row from create.md step 11, with the repository's current address",
    );
  }
}

/**
 * Every finding in the docs set, rule by rule, then by page and line.
 * @param {Docs} docs
 * @param {Options} [options]
 * @returns {Finding[]}
 */
export function inspectDocs(docs, options = {}) {
  const index = options.index ?? "README.md";
  /** @type {Finding[]} */
  const findings = [];
  /** @type {Add} */
  const add = (rule, file, line, message, fix) => {
    findings.push({ rule, file, line, message, fix });
  };
  if (!docs.has(index)) {
    add("indexed", index, 1, `there is no ${index}`, `write ${index} from templates/README.md`);
  } else {
    indexed(docs, index, add);
    framed(docs, index, add);
  }
  resolves(docs, add, options);
  superseded(docs, add);
  generated(docs, add, options);
  small(docs, add);
  banned(docs, add, options.banned ?? []);
  examples(docs, add, options);
  titled(docs, add);
  listed(docs, add);
  entryBlock(docs, add, options.entry);
  // Plain code-unit order, never the locale's, so every machine prints the same report.
  const order = (/** @type {string} */ x, /** @type {string} */ y) => (x < y ? -1 : x > y ? 1 : 0);
  return findings.sort(
    (a, b) =>
      RULES.indexOf(a.rule) - RULES.indexOf(b.rule) || order(a.file, b.file) || a.line - b.line,
  );
}
