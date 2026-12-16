import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

import { sample } from "./sample.mjs";

// The two scripts as a person runs them, on an invented article saved in a temporary folder.

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(os.tmpdir(), "article-scoreboard-"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

function run(script: string, ...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(import.meta.dirname, script), ...args],
    { encoding: "utf8" },
  );
  return { status, stdout, stderr };
}

function save(options?: Parameters<typeof sample>[0], draft = true) {
  const { workbook, article } = sample(options);
  writeFileSync(path.join(folder, "workbook.md"), workbook);
  if (draft) writeFileSync(path.join(folder, "article.md"), article);
}

const scoreboard = () => run("scoreboard.mjs", folder);

test("given an article's folder, then numbers.mjs prints its numbers, level, rules and review as JSON", () => {
  save();
  const { status, stdout } = run("numbers.mjs", folder);
  expect(status).toBe(0);
  const read = JSON.parse(stdout);
  expect(Object.keys(read)).toEqual([
    "at",
    "next",
    "numbers",
    "level",
    "publish",
    "talk",
    "review",
    "warnings",
  ]);
  expect(read.numbers.fromYou.percent).toBe(60);
  expect(run("numbers.mjs", folder).stdout).toBe(stdout);
});

test("given an article's folder, then the widget shows the level and the five boxes, in five colours", () => {
  save();
  const { status, stdout } = scoreboard();
  expect(status).toBe(0);
  expect(stdout).toMatch(/^export default \(\) => \{/);
  expect(stdout).not.toMatch(/__[A-Z]/);
  for (const text of [
    "🐣 Good enough ▰▰▱ 2/3 · next: From you 70%",
    "9/10",
    "67%",
    "2 of 3 steps done",
    "OK: 30",
    "great: 60",
    "1 min",
    "60%",
    "ready: 60%",
    "great: 70%",
    "Your exact words: at least 51",
    "Your answers, reworded by AI: 9",
    "AI text you reviewed: 0",
    "AI text not reviewed yet: 40",
    "Ready. Say 10 more words your way for great",
  ]) {
    expect(stdout).toContain(`>${text}</text>`);
  }
  const boxes = [...stdout.matchAll(/rx='12' fill=\{(\w+)\}/g)].map((box) => box[1]);
  expect(new Set(boxes).size).toBe(5);
});

test("given a correction To review, then the box is red and shows the pending grade", () => {
  save({ correction: "To review · 8.6/10 if accepted" });
  const { stdout } = scoreboard();
  expect(stdout).toContain("--cds-chart-status-critical");
  expect(stdout).toContain(">Pending: 8.6/10</text>");
  expect(stdout).toContain("Not good enough yet: 0 of 1 boxes pass");
});

test("given no exam and no draft, then the boxes say so rather than show a zero grade", () => {
  const workbook = sample({ steps: ["To do", "To do", "Not ready"] }).workbook;
  writeFileSync(
    path.join(folder, "workbook.md"),
    workbook.replace(/\*\*Your grade[^\n]*\n/, "").replace(/\*\*Corrected[^]*?(?=\*\*Next)/, ""),
  );
  const { stdout } = scoreboard();
  expect(stdout).toContain(">Not graded yet</text>");
  expect(stdout).toContain(">No draft yet</text>");
  expect(stdout).not.toMatch(/>0\/10<|Pending|status-critical/);
});

test.each([
  ["a missing grade", () => save({ grade: "" }), "Your grade"],
  ["a draft that is not saved", () => save({}, false), "article.md"],
  ["no workbook", () => {}, "workbook.md"],
])(
  "given %s, then both scripts stop, print no number and name it, and the next step is to fix it",
  (_, prepare, line) => {
    prepare();
    for (const script of ["numbers.mjs", "scoreboard.mjs"]) {
      const { status, stdout, stderr } = run(script, folder);
      expect(status).toBe(2);
      expect(stderr).toContain(line);
      if (script === "scoreboard.mjs") expect(stdout).toBe("");
      else {
        const next = {
          who: "Claude",
          action: expect.stringContaining(line),
          where: "the Claude Doc",
        };
        expect(JSON.parse(stdout)).toEqual({ next });
      }
    }
  },
);

test("given a number typed by hand, then it is refused", () => {
  save();
  const { status, stdout } = run("scoreboard.mjs", folder, "--words", "9000");
  expect(status).toBe(2);
  expect(stdout).toBe("");
});
