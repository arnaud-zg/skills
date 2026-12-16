import { spawnSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "vitest";

// The script as a person runs it, on the code that scoreboard.txt ships.

function scoreboard(...args: string[]) {
  const script = path.join(import.meta.dirname, "scoreboard.mjs");
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

test("given a grade under the pass mark, then the box is red and says how many boxes pass", () => {
  const { status, stdout } = scoreboard("--grade", "6.5", "--pass", "1/4", "--done", "3/10");
  expect(status).toBe(0);
  expect(stdout).toMatch(/^export default \(\) => \{/);
  expect(stdout).not.toMatch(/__[A-Z]/);
  expect(stdout).toContain(">6.5/10</text>");
  expect(stdout).toContain("--cds-chart-status-critical");
  expect(stdout).toContain("Not good enough yet: 1 of 4 boxes pass");
  expect(stdout).toContain(">30%</text>");
  expect(stdout).toContain(">3 of 10 steps done</text>");
});

test("given a grade at the pass mark, then the box is green", () => {
  const { stdout } = scoreboard("--grade", "8", "--pass", "4/4", "--done", "6/10");
  expect(stdout).toContain("--cds-chart-status-good");
  expect(stdout).toContain("All 4 boxes pass");
});

test("given a pending grade, then a label and a lighter bar show it beside the grade", () => {
  const args = ["--grade", "5", "--pass", "1/4", "--done", "3/10"];
  const { stdout } = scoreboard(...args, "--pending", "8.6");
  expect(stdout).toContain(">Pending: 8.6/10</text>");
  expect(stdout).toContain("width={inner * 8.6 / 10}");
  expect(stdout).toContain(">5/10</text>");
  expect(scoreboard(...args).stdout).not.toMatch(/pending|status-good/i);
});

test("given no grade yet, then it says so in a neutral colour rather than show a zero", () => {
  const { stdout } = scoreboard("--done", "1/10");
  expect(stdout).toContain("Not graded yet");
  expect(stdout).not.toContain("0/10<");
  expect(stdout).not.toContain("status-critical");
});

test("given a draft and the planned range, then two boxes show the words and the minutes with both levels and a verdict", () => {
  const { stdout } = scoreboard("--done", "7/10", "--words", "2140", "--length", "3000-4000");
  expect(stdout).not.toMatch(/__[A-Z]/);
  for (const text of [
    "2,140",
    "OK: 1,500",
    "great: 3,000",
    "9 min",
    "OK: 6 min",
    "great: 13 min",
  ]) {
    expect(stdout).toContain(`>${text}</text>`);
  }
  expect(stdout).toContain("2140 / 4000");
  expect(stdout).toContain(">Good enough. 860 more words for great</text>");
  expect(stdout).toContain(">Good enough. About 4 more min for great</text>");
});

test("given the person's own OK level, then the tick follows it", () => {
  const args = ["--done", "7/10", "--words", "2140", "--length", "3000-4000", "--ok", "2500"];
  const { stdout } = scoreboard(...args);
  expect(stdout).toContain(">OK: 2,500</text>");
  expect(stdout).toContain("Not enough. 360 more words for OK");
});

test("given no draft, then the boxes show 0 and the levels", () => {
  const { stdout } = scoreboard("--done", "1/10", "--length", "3000-4000");
  expect(stdout).toContain(">0</text>");
  expect(stdout).toContain(">0 min</text>");
  expect(stdout).toContain(">great: 3,000</text>");
  expect(stdout).toContain(">No draft yet</text>");
});

test("given no length planned, then the words show without any level", () => {
  const { status, stdout } = scoreboard("--done", "7/10", "--words", "2140");
  expect(status).toBe(0);
  expect(stdout).not.toMatch(/__[A-Z]|OK:|great/);
  expect(stdout).toContain(">No length planned yet</text>");
});

test("given any values, then the four boxes have the same size and four colours", () => {
  const { stdout } = scoreboard("--done", "7/10", "--words", "2140", "--length", "3000-4000");
  const boxes = [...stdout.matchAll(/width=\{bw\} height=\{bh\} rx='12' fill=\{(\w+)\}/g)];
  expect(new Set(boxes.map((box) => box[1])).size).toBe(4);
});

test.each([
  [["--done", "1/10", "--words", "many"]],
  [["--done", "1/10", "--length", "4000-3000"]],
  [["--done", "1/10", "--length", "3000-4000", "--ok", "3500"]],
  [["--done", "11/10"]],
  [["--done", "1/10", "--grade", "12", "--pass", "1/2"]],
  [["--done", "1/10", "--grade", "7"]],
  [["--done", "1/10", "--pending", "7"]],
  [["--done", "1/10", "--grade", "7", "--pass", "1/2", "--pending", "11"]],
  [[]],
])("given %j, then it stops and prints no code", (args) => {
  const { status, stdout, stderr } = scoreboard(...args);
  expect(status).toBe(2);
  expect(stdout).toBe("");
  expect(stderr).toContain("✗");
});
