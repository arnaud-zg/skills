import { spawnSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "vitest";

function contrast(...args: string[]) {
  const script = path.join(import.meta.dirname, "contrast.mjs");
  const { status, stdout } = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  return { status, stdout };
}

test("given black on white, then the ratio is 21:1 and it holds", () => {
  const { status, stdout } = contrast("text:#000000:#ffffff");
  expect(status).toBe(0);
  expect(stdout).toContain("✓ text:#000000:#ffffff 21:1, needs 4.5:1");
});

test("given a grey of 4.47:1, then it is too weak for text and enough for large text and arrows", () => {
  expect(contrast("large:#777777:#ffffff", "graphic:#777777:#ffffff").status).toBe(0);
  const { status, stdout } = contrast("graphic:#777777:#ffffff", "text:#777777:#ffffff");
  expect(status).toBe(1);
  expect(stdout).toContain("✗ text:#777777:#ffffff 4.47:1, needs 4.5:1");
});

test.each([[[]], [["text:red:#ffffff"]], [["small:#000000:#ffffff"]]])(
  "given %j, then it asks for a pair it can measure",
  (args) => expect(contrast(...args).status).toBe(2),
);
