import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fakeContext } from "maturity-score/testing";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { calm, evaluated, shownByExample, skills, wellBuilt } from "./skill-quests.js";

const PLUGIN = "plugins/arnaud-zg";
const tidy = { id: "tidy-imports", names: ["tidy-imports"] };

let cwd = "";
beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), "skill-quests-"));
});
afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

const write = (file: string, text = "") => {
  const full = path.join(cwd, PLUGIN, file);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, text);
};
const world = (run: (args: readonly string[]) => Promise<string> = () => Promise.resolve("")) => ({
  ...fakeContext(),
  cwd,
  now: new Date("2026-12-17T12:00:00Z"),
  run: (_command: string, args: readonly string[]) => run(args),
});

describe("which skills are scored", () => {
  test("every folder with a SKILL.md, and no other", async () => {
    write("skills/tidy-imports/SKILL.md");
    write("skills/notes/README.md");

    const found = await skills()(world());

    expect(found.map(({ id }) => id)).toEqual(["tidy-imports"]);
  });
});

describe("a skill is well built", () => {
  test("given its checker finds nothing, then it is", async () => {
    const context = world(() => Promise.resolve(JSON.stringify({ findings: [] })));

    expect(await wellBuilt().check(tidy, context)).toEqual({
      met: true,
      evidence: "0 rules broken",
    });
  });

  test("given the checker exits 1 with a finding, then it is not, and the finding is counted", async () => {
    const stdout = JSON.stringify({ findings: [{}] });
    const context = world(() => Promise.reject(Object.assign(new Error("exit 1"), { stdout })));

    expect(await wellBuilt().check(tidy, context)).toEqual({
      met: false,
      evidence: "1 rule broken",
    });
  });

  test("given the checker cannot run, then it says nothing rather than guess", async () => {
    const context = world(() => Promise.reject(new Error("no node")));

    await expect(wellBuilt().check(tidy, context)).rejects.toThrow("no node");
  });
});

describe("a skill is shown and evaluated", () => {
  test("given neither, then both say what is missing", async () => {
    expect(await shownByExample().check(tidy, world())).toEqual({
      met: false,
      evidence: "no examples/tidy-imports/",
    });
    expect(await evaluated().check(tidy, world())).toEqual({
      met: false,
      evidence: "no eval case waits for it",
    });
  });

  test("given a grader that waits for the skill, then it is evaluated", async () => {
    write("evals/sorts/graders/skill-fired.md", `"(?:[\\w-]+:)?tidy-imports"`);
    write("evals/sorts/graders/other.md", `"(?:[\\w-]+:)?tidy-imports"`);

    expect(await evaluated().check(tidy, world())).toEqual({ met: true, evidence: "1 eval case" });
  });

  test("given a grader that waits for its check script, then it is evaluated", async () => {
    write("skills/tidy-imports/scripts/check-tidy.mjs");
    write("evals/sorts/graders/ran.md", "check-tidy\\.mjs.*--strict");

    expect((await evaluated().check(tidy, world())).met).toBe(true);
  });

  test("given an eval of another skill that only mentions it, then it is not evaluated", async () => {
    write("evals/other/graders/skill-fired.md", "the tidy-imports skill is not needed here");

    expect((await evaluated().check(tidy, world())).met).toBe(false);
  });
});

describe("a skill is calm", () => {
  const log = (first: string, commits: string[]) =>
    world((args) =>
      Promise.resolve((args.at(-1)?.endsWith("SKILL.md") ? [first] : commits).join("\n")),
    );
  const OLD = "2026-06-01T00:00:00Z\tfeat(tidy-imports): add it";

  test.each([
    ["out for 6 months, nothing breaking", OLD, [OLD], true, "0 breaking changes in 3 months"],
    [
      "broken last month",
      OLD,
      ["2026-11-20T00:00:00Z\tfeat(tidy-imports)!: rename a verb", OLD],
      false,
      "1 breaking change in 3 months",
    ],
    [
      "another skill broke in a commit touching it",
      OLD,
      ["2026-11-20T00:00:00Z\tfeat(arnaud-zg)!: remove a skill", OLD],
      true,
      "0 breaking changes in 3 months",
    ],
    [
      "out for a month",
      "2026-11-20T00:00:00Z\tfeat(tidy-imports): add it",
      [],
      false,
      "out since 2026-11-20, 3 months wanted",
    ],
  ])("given %s", async (_case, first, commits, met, evidence) => {
    expect(await calm().check(tidy, log(first, commits))).toEqual({ met, evidence });
  });
});

test("the config loads in Node as the command loads it", () => {
  const config = path.join(import.meta.dirname, "../maturity-score.config.ts");

  const { status, stderr } = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", `await import(${JSON.stringify(config)})`],
    { encoding: "utf8" },
  );

  expect(stderr).not.toContain("ERR_");
  expect(status).toBe(0);
});
