#!/usr/bin/env node
// Records an OK under the passages of the saved workbook.md: "**Review:** OK · code 3f9a1c2b". The
// code holds the OK to the text they read: another text has another code.
//
// Usage: node approve.mjs <article folder> [--stamp] [--said "<their words>"]
//
// It writes one under every passage the draft holds, code blocks, lists and quotes included, once each
// row of the read-aloud chapter is OK. No such table, in an older workbook? --said gives their own
// words. With --stamp it only adds the missing code beside each OK that is already there.
// An approval is never theirs to count: without a "Your words:" line it is text they reviewed.
// Exit 0 once written, 1 when something is not OK yet, 2 when a value cannot be read; then nothing is
// written. Node only, no dependencies.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { articleNumbers, readArticle, Unreadable } from "./article.mjs";
import { authorship, excerpt, okWith, passagesOf, withReviews } from "./authorship.mjs";
import { nextLine } from "./next.mjs";
import { parseWorkbook, withoutBar } from "./workbook.mjs";

/** @param {string} message @param {number} code @returns {never} */
function stop(message, code) {
  console.error(`✗ ${message}`);
  console.error("Nothing was written");
  process.exit(code);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { stamp: { type: "boolean" }, said: { type: "string" } },
  });
  const [folder] = positionals;
  if (!folder) throw new Unreadable('usage: approve.mjs <article folder> [--stamp] [--said "…"]');
  await readArticle(folder);
  const path = join(folder, "workbook.md");
  const text = readFileSync(path, "utf8");
  const article = withoutBar(readFileSync(join(folder, "article.md"), "utf8"));
  const { rows, texts, answers } = parseWorkbook(text);

  if (!values.stamp) {
    const open = rows.filter(({ review }) => review !== "OK");
    if (open.length) stop(`${open.map(({ name }) => `"${name}"`).join(", ")}: not OK yet`, 1);
    if (!rows.some(({ kind }) => kind === "part") && !values.said?.trim()) {
      stop('no table "Part of the draft" to read their OK from → give their words with --said', 1);
    }
    const refused = passagesOf(text).filter(({ state }) => state === "Not OK");
    if (refused.length) stop(`"${excerpt(refused[0].text)}" is Not OK`, 1);
  }
  /** Their codes, by text: only what the draft holds. */
  const known = new Map(
    authorship(article, text, texts, answers).passages.map(({ whole, hash }) => [whole, hash]),
  );
  const { text: approved, written } = withReviews(text, ({ block, review, code }) => {
    const hash = known.get(block.text);
    if (!hash || code === hash) return undefined;
    return values.stamp && (review !== "OK" || code) ? undefined : okWith(hash);
  });
  const { next, at, numbers } = await articleNumbers(approved, article, folder);
  writeFileSync(path, approved);
  const { percent, exact, reworded, reviewed } = numbers.fromYou;
  console.info(`✓ ${written} OK recorded in ${path}`);
  console.info(
    `From you: ${percent}% (${exact + reworded} words). Reviewed, not theirs: ${reviewed}`,
  );
  console.info(`Where: ${at}`);
  console.info(nextLine(next));
}

try {
  await main();
} catch (error) {
  stop(/** @type {Error} */ (error).message, 2);
}
