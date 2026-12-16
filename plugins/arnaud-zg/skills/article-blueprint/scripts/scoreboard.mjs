#!/usr/bin/env node
// Prints the scoreboard widget of scoreboard.md with its values filled in.
//
// Usage: node scoreboard.mjs --done <done>/<steps> [--grade <average> --pass <passing>/<boxes>]
//
// `snapshot.mjs` prints these arguments on its "Scoreboard:" line. With no grade, the box says
// "Not graded yet". Exit 0 with the code on stdout, 2 on a wrong value. Node only, no dependencies.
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
    return parseArgs({ options: { done: string, grade: string, pass: string } }).values;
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

const { done: steps, grade: average, pass } = options();
const [done, all] = count("done", steps);
let grade = 0;
let note = "Not graded yet";
if (average !== undefined || pass !== undefined) {
  grade = Number(average);
  if (!average || !(grade >= 0 && grade <= 10)) stop("--grade is a number from 0 to 10");
  const [passing, boxes] = count("pass", pass);
  note =
    passing === boxes
      ? `All ${boxes} boxes pass`
      : `Not good enough yet: ${passing} of ${boxes} boxes pass`;
}
const graded = average !== undefined;

/** @type {Record<string, string | number>} */
const values = {
  GRADE: grade,
  GRADE_TEXT: graded ? `${grade}/10` : "–",
  TONE: graded ? (grade < PASS_MARK ? "status-critical" : "status-good") : "axis",
  NOTE: note,
  DONE: done,
  STEPS: all,
  PERCENT: Math.round((done / all) * 100),
};

const page = readFileSync(new URL("../scoreboard.md", import.meta.url), "utf8");
const code = /^```text\n([\s\S]*?)^```$/m.exec(page)?.[1] ?? stop("scoreboard.md holds no code");
process.stdout.write(code.replace(/__([A-Z_]+?)__/g, (_, name) => String(values[name])));
