import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { defineGame } from "maturity-score";
import { fakeContext, questContract, sampleSubject } from "maturity-score/testing";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { game, levelLine, PACKAGE_VERSION, play, standing } from "./levels.mjs";

// The built-in rule against the real package, on every mix of facts around each level's edge.

const BASE = {
  grade: 8 as number | undefined,
  weakest: "Quest 1",
  words: 3000,
  length: { ok: 1500, great: 3000, most: 4000 } as { ok: number; great: number; most?: number },
  percent: 70,
  toReady: 0,
  toGreat: 0,
  share: { ready: 60, great: 70 },
  left: 0,
  nextStep: undefined as string | undefined,
};

const cases = [undefined, 7.9, 8].flatMap((grade) =>
  [0, 1499, 1500, 2999, 3000, 4000, 4001].flatMap((words) =>
    [59, 60, 69, 70].flatMap((percent) =>
      [0, 2].map((left) => ({ ...BASE, grade, words, percent, left, nextStep: "9. Publish" })),
    ),
  ),
);

let empty: string;
beforeAll(() => {
  empty = mkdtempSync(path.join(os.tmpdir(), "article-no-package-"));
});
afterAll(() => rmSync(empty, { recursive: true, force: true }));

test("given every mix of facts, then the built-in rule gives the package's level, XP and next quest", async () => {
  const reached = new Set();
  for (const facts of cases) {
    const real = await play(facts, import.meta.dirname);
    const own = await play(facts, empty);
    expect(real.by).toBe(`maturity-score ${PACKAGE_VERSION}`);
    expect(own.by).toBe("the built-in rule");
    expect(own.standing, JSON.stringify(facts)).toEqual(real.standing);
    reached.add(real.standing.name);
  }
  expect([...reached].sort()).toEqual(["Draft", "Good enough", "Great", "Published"]);
});

test("given another version of the package, then the built-in rule plays", async () => {
  const folder = path.join(empty, "node_modules", "maturity-score");
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "package.json"), '{ "version": "9.0.0" }');
  expect((await play(BASE, empty)).by).toBe("the built-in rule");
  rmSync(path.join(empty, "node_modules"), { recursive: true });
});

test("given the levels, then the package accepts them as a game", () => {
  const { subjects, levels } = game(BASE);
  const [start, ...above] = levels;
  const checked = above.map((level) => ({ ...level, quests: level.quests ?? {} }));
  expect(() => defineGame({ subjects, levels: [start, ...checked] })).not.toThrow();
});

for (const { quests = {} } of game(BASE).levels) {
  for (const [name, quest] of Object.entries(quests)) {
    questContract(name, () => quest, { subject: sampleSubject(), context: fakeContext() });
  }
}

describe("given each level's edge", () => {
  test.each([
    ["a grade under 8", { grade: 7.9 }, "Draft", "Quest grade"],
    ["no grade", { grade: undefined }, "Draft", "Quest grade"],
    ["1 word under OK", { words: 1499 }, "Draft", "Words"],
    ["59% checked", { percent: 59 }, "Draft", "Human-checked"],
    ["60% checked", { percent: 60 }, "Good enough", "Human-checked 70%"],
    ["1 word under the range", { words: 2999 }, "Good enough", "Planned length"],
    ["1 word over the range", { words: 4001 }, "Good enough", "Planned length"],
    ["a step left", { left: 1, nextStep: "10. Lessons" }, "Great", "All steps done"],
    ["nothing left", {}, "Published", undefined],
  ])("when there is %s, then it is %s at %s", async (_, change, name, next) => {
    const reached = await standing(game({ ...BASE, ...change }));
    expect(reached.name).toBe(name);
    expect(reached.next?.quest).toBe(next);
  });

  test("when it is shown, then one line holds the level, the XP and the next quest", async () => {
    const reached = await standing(game({ ...BASE, percent: 40, toReady: 360 }));
    expect(levelLine(reached)).toBe("🥚 Draft ▰▰▰▱ 3/4 · next: Human-checked");
    expect(reached.next?.evidence).toBe("check or rewrite 360 AI words your way");
    expect(levelLine(await standing(game(BASE)))).toBe("🏆 Published · top level");
  });
});
