#!/usr/bin/env node
// Prints what to send to the scoreboard widget, with the article's numbers filled in.
//
// Usage: node scoreboard.mjs <article folder> [--full]
//
// The first time, or with --full, it prints the whole code, from scoreboard.txt. After that it prints
// two payloads, one a line: a `draft-edit` with only what changed since the last time, then
// `publish`. What it printed last is kept in data/scoreboard.txt. The widget refuses an edit? Its code
// is not that one: run again with --full.
// It takes no number: each one is read from the saved workbook.md and article.md, as numbers.mjs
// does. With no grade, the box says "Not graded yet"; with no pending grade, its label and bar are
// left out. Exit 0, with nothing on stdout when no number changed, 2 when a value cannot be read. Node
// only, no dependencies.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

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
  const { ready, great, toReady, toGreat, percent, total, goOn } = from;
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
      : percent < ready && goOn
        ? `You chose to go on with ${percent}%`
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

/** The widget takes no more in one call. */
const MOST_EDITS = 64;

/**
 * The edits from one code to the other. Each quote is there once when its turn comes, as the widget
 * asks, and together they give the new code.
 * @param {string} old @param {string} code
 */
function editsBetween(old, code) {
  const edits = [];
  let now = old;
  while (now !== code) {
    let start = 0;
    while (now[start] === code[start]) start++;
    // The end of this change: the first place where a good part of the old code goes on in the new.
    const [end, to] = resume(now, code, start);
    let [from, until] = [start, end];
    const once = () => now.split(now.slice(from, until)).length === 2;
    while (until === from || !once()) {
      if (from > 0 && (start - from <= until - end || until === now.length)) from--;
      else until++;
    }
    const exact = now.slice(from, until);
    const replacement = now.slice(from, start) + code.slice(start, to) + now.slice(end, until);
    edits.push({ quote: { exact }, replacement });
    now = now.slice(0, from) + replacement + now.slice(until);
  }
  return edits;
}

/** Where both codes go on the same, after a change. @param {string} old @param {string} code @param {number} start */
function resume(old, code, start) {
  const same = 12;
  for (let far = 1; start + far < old.length + code.length; far++) {
    for (let at = 0; at <= far; at++) {
      const [end, to] = [start + at, start + far - at];
      const next = old.slice(end, end + same);
      if (next && next === code.slice(to, to + same)) return [end, to];
    }
  }
  return [old.length, code.length];
}

const args = process.argv.slice(2);
const full = args.includes("--full");
const rest = args.filter((one) => one !== "--full");
const last = join(rest[0] ?? "", "data", "scoreboard.txt");
await run(
  (article) => {
    const code = board(article);
    const old = !full && existsSync(last) ? readFileSync(last, "utf8") : undefined;
    mkdirSync(join(rest[0], "data"), { recursive: true });
    writeFileSync(last, code);
    if (old === undefined) return code;
    if (old === code) {
      console.error("No number changed: nothing to send");
      return "";
    }
    const edits = editsBetween(old, code);
    /** @type {Record<string, unknown>[]} */
    const payloads = [];
    for (let at = 0; at < edits.length; at += MOST_EDITS) {
      payloads.push({ kind: "draft-edit", edits: edits.slice(at, at + MOST_EDITS) });
    }
    payloads.push({ kind: "publish" });
    return payloads.map((one) => `${JSON.stringify(one)}\n`).join("");
  },
  undefined,
  rest,
);
