#!/usr/bin/env node
// Prints the scoreboard widget, scoreboard.txt, with the article's numbers filled in.
//
// Usage: node scoreboard.mjs <article folder>
//
// It takes no number: each one is read from the saved workbook.md and article.md, as numbers.mjs
// does. With no grade, the box says "Not graded yet"; with no pending grade, its label and bar are
// left out. Exit 0 with the code on stdout, 2 when a value cannot be read. Node only, no dependencies.
import { readFileSync } from "node:fs";

import { run } from "./article.mjs";
import { shown } from "./length.mjs";
import { PASS_MARK } from "./workbook.mjs";

/** @param {import("./article.mjs").ArticleNumbers} article */
function board({ numbers: { grade, progress, words, minutes, fromYou: from }, level }) {
  const { value: own, pending, passing, boxes } = grade;
  const note =
    passing === boxes
      ? `All ${boxes} boxes pass`
      : `Not good enough yet: ${passing} of ${boxes} boxes pass`;
  const { ready, great, toReady, toGreat, percent, total } = from;
  /** @param {string} name @param {number} left @param {string} next */
  const climb = (name, left, next) =>
    `${name}. Say ${shown(left)} more ${left === 1 ? "word" : "words"} your way ${next}`;
  /** @type {Record<string, string | number>} */
  const values = {
    LEVEL: level.line,
    GRADE: own ?? 0,
    GRADE_TEXT: own === undefined ? "–" : `${own}/10`,
    TONE: own === undefined ? "axis" : own < PASS_MARK ? "status-critical" : "status-good",
    PENDING: pending ?? 0,
    NOTE: own === undefined ? "Not graded yet" : note,
    DONE: progress.done,
    STEPS: progress.steps,
    PERCENT: progress.percent,
    WORDS: words.value,
    WORDS_TEXT: shown(words.value),
    WORDS_NOTE: words.verdict,
    MINUTES: minutes.value,
    MINUTES_NOTE: minutes.verdict,
    END: words.most ?? words.great,
    OK: words.ok,
    OK_TEXT: shown(words.ok),
    OK_MINUTES: minutes.ok,
    GREAT: words.great,
    GREAT_TEXT: shown(words.great),
    GREAT_MINUTES: minutes.great,
    FROM_YOU: total ? `${percent}%` : "–",
    FROM_YOU_WORDS: shown(from.exact + from.reworded),
    AI_WORDS: shown(from.reviewed + from.unreviewed),
    AI: total ? `${100 - percent}%` : "–",
    TOTAL: total || 1,
    EXACT: from.exact,
    EXACT_TEXT: shown(from.exact),
    REWORDED: from.reworded,
    REWORDED_TEXT: shown(from.reworded),
    REVIEWED: from.reviewed,
    REVIEWED_TEXT: shown(from.reviewed),
    UNREVIEWED_TEXT: shown(from.unreviewed),
    READY_SHARE: ready,
    GREAT_SHARE: great,
    FROM_YOU_NOTE: !total
      ? "No draft yet"
      : percent < ready
        ? climb("Not ready", toReady, "to be ready")
        : percent < great
          ? climb("Ready", toGreat, "for great")
          : "Great",
  };
  const code = readFileSync(new URL("../scoreboard.txt", import.meta.url), "utf8");
  return code
    .split("\n")
    .filter((line) => pending !== undefined || !line.includes("__PENDING__"))
    .join("\n")
    .replace(/__([A-Z_]+?)__/g, (_, name) => String(values[name]));
}

await run(board);
