#!/usr/bin/env node
// Prints the scoreboard widget, scoreboard.txt, with its values filled in.
//
// Usage: node scoreboard.mjs --done <done>/<steps> [--grade <average> --pass <passing>/<boxes>
//        [--pending <average>]] [--words <n>] [--length <low>-<high> [--ok <n>]]
//
// `snapshot.mjs` prints these arguments on its "Scoreboard:" line. With no grade, the box says
// "Not graded yet". With no pending grade, its label and its bar are left out; with no
// length planned, so are its levels. With no words, there is no draft yet. Exit 0 with the code on stdout, 2 on a wrong value. Node only, no dependencies.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { minutes, parseLength, shown, verdict } from "./length.mjs";
import { PASS_MARK } from "./workbook.mjs";

/** @param {string} message @returns {never} */
function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(2);
}

function options() {
  try {
    const string = /** @type {const} */ ({ type: "string" });
    const steps = { done: string, grade: string, pass: string, pending: string };
    return parseArgs({ options: { ...steps, words: string, length: string, ok: string } }).values;
  } catch (error) {
    return stop(/** @type {Error} */ (error).message);
  }
}

/** @param {string} name @param {string} [value] */
function count(name, value = "") {
  const [, part, all] = /^(\d+)\/(\d+)$/.exec(value) ?? [];
  if (!Number(all) || Number(part) > Number(all)) stop(`--${name} is a count such as 4/10`);
  return [Number(part), Number(all)];
}

/** @param {string} name @param {string} [value] */
function average(name, value) {
  const grade = Number(value);
  if (!value || !(grade >= 0 && grade <= 10)) stop(`--${name} is a number from 0 to 10`);
  return grade;
}

/** @param {string} [range] @param {string} [ok] */
function planned(range, ok) {
  if (range === undefined && ok === undefined) return undefined;
  const length = parseLength(`${range ?? ""} words${ok === undefined ? "" : ` (OK from ${ok})`}`);
  return length ?? stop("--length is a range such as 3000-4000, and --ok is under it");
}

const { done: steps, grade: own, pass, pending, words: written = "0", ...plan } = options();
if (!/^\d+$/.test(written)) stop("--words is a count such as 2140");
const words = Number(written);
const length = planned(plan.length, plan.ok);
const notes = verdict(words, length);
const [done, all] = count("done", steps);
let grade = 0;
let note = "Not graded yet";
if (own !== undefined || pass !== undefined || pending !== undefined) {
  grade = average("grade", own);
  const [passing, boxes] = count("pass", pass);
  note =
    passing === boxes
      ? `All ${boxes} boxes pass`
      : `Not good enough yet: ${passing} of ${boxes} boxes pass`;
}
const graded = own !== undefined;

/** @type {Record<string, string | number>} */
const values = {
  GRADE: grade,
  GRADE_TEXT: graded ? `${grade}/10` : "–",
  TONE: graded ? (grade < PASS_MARK ? "status-critical" : "status-good") : "axis",
  PENDING: pending === undefined ? 0 : average("pending", pending),
  NOTE: note,
  DONE: done,
  STEPS: all,
  PERCENT: Math.round((done / all) * 100),
  WORDS: words,
  WORDS_TEXT: shown(words),
  WORDS_NOTE: notes.words,
  MINUTES: minutes(words),
  MINUTES_NOTE: notes.minutes,
  END: length ? (length.most ?? length.great) : 1,
  ...(length && {
    OK: length.ok,
    OK_TEXT: shown(length.ok),
    OK_MINUTES: minutes(length.ok),
    GREAT: length.great,
    GREAT_TEXT: shown(length.great),
    GREAT_MINUTES: minutes(length.great),
  }),
};

const code = readFileSync(new URL("../scoreboard.txt", import.meta.url), "utf8");
const lines = code.split("\n");
const kept = lines.filter(
  (line) =>
    (pending !== undefined || !line.includes("__PENDING__")) &&
    (length !== undefined || !/__(OK|GREAT)/.test(line)),
);
process.stdout.write(kept.join("\n").replace(/__([A-Z_]+?)__/g, (_, name) => String(values[name])));
