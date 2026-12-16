#!/usr/bin/env node
// Prints the scoreboard widget, scoreboard.txt, with its values filled in.
//
// Usage: node scoreboard.mjs --done <done>/<steps> [--grade <average> --pass <passing>/<boxes>
//        [--pending <average>]]
//
// `snapshot.mjs` prints these arguments on its "Scoreboard:" line. With no grade, the box says
// "Not graded yet". With no pending grade, its label and its bar are left out. Exit 0 with the code on stdout, 2 on a wrong value. Node only, no dependencies.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { PASS_MARK } from "./workbook.mjs";

/** @param {string} message @returns {never} */
function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(2);
}

function options() {
  try {
    const string = /** @type {const} */ ({ type: "string" });
    return parseArgs({ options: { done: string, grade: string, pass: string, pending: string } })
      .values;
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

const { done: steps, grade: own, pass, pending } = options();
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
};

const code = readFileSync(new URL("../scoreboard.txt", import.meta.url), "utf8");
const lines = code.split("\n");
const shown = lines.filter((line) => pending !== undefined || !line.includes("__PENDING__"));
process.stdout.write(
  shown.join("\n").replace(/__([A-Z_]+?)__/g, (_, name) => String(values[name])),
);
