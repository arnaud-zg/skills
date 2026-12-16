#!/usr/bin/env node
// Saves a Claude Doc export into an article's folder, then says what is left to do in it.
//
// Usage: node snapshot.mjs <export> [<article folder>] [--doc <link or id>] [--as workbook|article]
//
// <export> is where the markdown export landed: the .md itself, a file holding the connector's
// result, or the session's transcript (.jsonl, or the folder of transcripts, read newest first).
// The base64 is decoded from there because a model that retypes it gets it wrong. A transcript can
// hold exports of several docs, so it needs `--doc`; the last export of that doc wins.
// One doc has a workbook tab and a Draft tab, and an export is named "<doc> – <tab>.md": the article
// is read from the Draft tab only, and the workbook never is.
// With a folder it writes <as>.md, plus data/prompt-<letter>.json for each filled paste zone of a
// workbook. With none it only reports. The scoreboard's line counts the words of the saved article.md,
// so save the workbook first, then the Draft tab: the last line printed is the right one. Exit 0 when it holds, 1 when a paste zone is not valid JSON
// (nothing is written), 2 when there is no export to read. Node only, no dependencies.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { countWords, lengthArgument, shown } from "./length.mjs";
import { isDone, parseWorkbook, PASS_MARK, score, SECTIONS } from "./workbook.mjs";

/** @param {string} message @returns {never} */
function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(2);
}

function options() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: { doc: { type: "string" }, as: { type: "string", default: "workbook" } },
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

/**
 * The last markdown export of the tab asked for in a text, escaped or not.
 * @param {string} text @param {boolean} draft @param {string} [doc]
 */
function exported(text, draft, doc) {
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
    return bytes.toString("utf8");
  }
  return undefined;
}

/** @param {string} path @param {boolean} draft @param {string} [doc] */
function markdown(path, draft, doc) {
  if (!existsSync(path)) stop(`${path} does not exist`);
  const folder = statSync(path).isDirectory();
  if (path.endsWith(".md") && !folder) return readFileSync(path, "utf8");
  if (!doc && (folder || path.endsWith(".jsonl"))) {
    stop("a transcript can hold several docs → add --doc <link>");
  }
  const files = folder
    ? readdirSync(path)
        .filter((name) => name.endsWith(".jsonl"))
        .map((name) => join(path, name))
        .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
    : [path];
  for (const file of files) {
    const text = exported(readFileSync(file, "utf8"), draft, doc);
    if (text !== undefined) return text;
  }
  const tab = draft ? "Draft" : "workbook";
  return stop(
    `no markdown export of the ${tab} tab${doc ? ` of ${doc}` : ""} in ${path} → export that tab first`,
  );
}

const { values, positionals } = options();
const [source, folder] = positionals;
if (!source) stop("usage: snapshot.mjs <export> [<article folder>] [--doc <link>] [--as article]");
if (values.as !== "workbook" && values.as !== "article") stop("--as is workbook or article");

const id = values.doc
  ?.replace(/[?#].*$/, "")
  .replace(/\/$/, "")
  .split("/")
  .pop();
const text = markdown(source, values.as === "article", id);
if (values.as === "article" && text.split(/\r?\n/).includes(`## ${SECTIONS[0]}`)) {
  stop("this export is the workbook, not the article → export the Draft tab");
}
const workbook = parseWorkbook(values.as === "workbook" ? text : "");
const { steps, quests, zones, layout } = workbook;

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

/** @param {string} name */
function saved(name) {
  const path = folder && join(folder, name);
  return path && existsSync(path) ? readFileSync(path, "utf8") : undefined;
}

/**
 * Prints the arguments of scoreboard.mjs.
 * @param {import("./workbook.mjs").Workbook} plan @param {string} [article]
 */
function scoreboard(plan, article) {
  const now = score(plan);
  if (!now.steps) return;
  const exam =
    now.grade === undefined ? "" : ` --grade ${now.grade} --pass ${now.passing}/${now.boxes}`;
  const pending = now.pending === undefined ? "" : ` --pending ${now.pending}`;
  const words = article === undefined ? "" : ` --words ${countWords(article)}`;
  const length = plan.length ? ` ${lengthArgument(plan.length)}` : "";
  if (!length) console.info('! length: none such as "3,000-4,000 words" in the blueprint');
  if (!words && plan.steps.some((step) => /full draft/i.test(step.name) && isDone(step))) {
    console.info("! words: the draft is not counted → save the Draft tab in the article folder");
  }
  console.info(`Scoreboard: --done ${now.done}/${now.steps}${exam}${pending}${words}${length}`);
}

const filled = zones.filter((zone) => zone.state === "filled");
if (folder) mkdirSync(filled.length ? join(folder, "data") : folder, { recursive: true });
save(`${values.as}.md`, text);
for (const { prompt, json } of filled) {
  save(join("data", `prompt-${prompt.toLowerCase()}.json`), `${JSON.stringify(json, null, 2)}\n`);
}

if (values.as === "workbook") {
  for (const problem of layout) console.info(`! layout: ${problem}`);
  const boxes = quests.filter((quest) => !quest.filled).map((quest) => quest.name);
  const empty = zones
    .filter((zone) => zone.state === "empty")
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
  scoreboard(workbook, saved("article.md"));
  const next = steps.find((step) => !isDone(step));
  if (next) console.info(`Next step: ${next.name} (${next.state})`);
  else if (steps.length) console.info("Next step: none, all are done");
} else {
  console.info(`Words: ${shown(countWords(text))}`);
  const plan = saved("workbook.md");
  if (plan) scoreboard(parseWorkbook(plan), text);
}
