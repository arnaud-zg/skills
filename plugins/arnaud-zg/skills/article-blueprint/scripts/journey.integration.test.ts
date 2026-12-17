import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { answerOf, viewOf } from "./fake-doc.mjs";
import { ORDER } from "./next.mjs";
import { wholeTemplate } from "./template.mjs";
import { withoutBar, withoutHead } from "./workbook.mjs";

// An invented article, from the empty template to "draft created", with the real scripts. Each step
// does what the next step asks, and nothing else: a step that nobody can do is a dead end.

const SKILL = path.join(import.meta.dirname, "..");
const read = (name: string) => readFileSync(path.join(SKILL, name), "utf8");
const TEMPLATE = wholeTemplate()
  .split(/^---$/m)
  .map((tab) => withoutHead(withoutBar(tab.trimStart())).trim())
  .join("\n\n")
  .replace(/\*\*Length:\*\*.*/, "**Length:** 40-400 words");

/** Each rule of order.md with who does it. */
const LISTED = [...read("order.md").matchAll(/^\d+\. `([\w-]+)` · (\w+) · /gm)].map(
  ([, rule, who]) => ({ rule, who }),
);

type Next = {
  who: string;
  action: string;
  where?: string;
  time?: string;
  see?: string;
  reply?: string;
  rule: string;
};

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(os.tmpdir(), "article-journey-"));
  writeFileSync(path.join(folder, "workbook.md"), TEMPLATE);
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const file = (name: string) => path.join(folder, name);
const load = (name: string) => (existsSync(file(name)) ? readFileSync(file(name), "utf8") : "");
function change(name: string, from: string | RegExp, to: string) {
  const before = load(name);
  const after = before.replace(from, () => to);
  expect(after, `nothing to change: ${String(from)}`).not.toBe(before);
  writeFileSync(file(name), after);
}
const done = (step: string) =>
  change(
    "workbook.md",
    new RegExp(String.raw`^\| (?:To do|In review) +(?=\| ${step})`, "m"),
    "| Done ",
  );

function run(script: string, ...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(import.meta.dirname, script), folder, ...args],
    { encoding: "utf8" },
  );
  expect(stderr + stdout, script).not.toContain("✗");
  expect(status).toBe(0);
  return stdout;
}

function chapter(...args: string[]) {
  writeFileSync(file("doc.json"), JSON.stringify(answerOf(load("workbook.md"))));
  for (const tab of ["dashboard", "material"] as const) {
    writeFileSync(file(`${tab}.json`), JSON.stringify(viewOf(load("workbook.md"), tab)));
  }
  const options = ["Not ready", "Ready", "Done"].map((name, order) => ({ name, order }));
  writeFileSync(file("menu.json"), JSON.stringify({ verdict: "allow", value: { options } }));
  const reads = ["doc", "dashboard", "material", "menu"].flatMap((name) => [
    "--reads",
    file(`${name}.json`),
  ]);
  const sent = JSON.parse(run("chapter.mjs", ...reads, ...args)) as { batch: unknown[] };
  expect(sent.batch.length).toBeGreaterThan(1);
}

const BENCH = "I missed the last train and slept on a cold bench until six.";
const TOLD = "A guard told me that the timetable had changed that week, and I laughed.";
const FACT = "Every night train is 40 minutes late.";
const CODE = "```sh\ntrains --late\n```";
const DRAFT = `# Trains\n\n${BENCH}\n\n## The guard\n\nClaude wrote this line about the guard at the station.\n\n${FACT}\n\n${CODE}\n\n> Try it: trains\n`;

/** What each rule asks, done by the one it names. */
function act({ rule, action }: Next, goOn: boolean) {
  const acts: Record<string, () => void> = {
    setup: () => done("2\\. "),
    map: () => change("workbook.md", "agreed:** No", "agreed:** Yes, 2030-01-15"),
    "start-prompts": () => done("5\\. "),
    boxes: () => {
      if (/^Write your answer/.test(action)) {
        const box = /^> (?:Example 1: w|W)rite here\.(?:\n>\n> Example 2: write here\.)?/m;
        change("workbook.md", box, `> ${BENCH}`);
      } else if (/^Paste/.test(action)) change("workbook.md", "> Paste here.", '> { "late": 40 }');
      else {
        expect(action).toContain("Grade every box");
        const box = /(Pass bar: [^\n]*\n\n)(?=> I missed)/g;
        const graded = load("workbook.md").replace(
          box,
          "$1**Your grade: 9/10 (pass is 8/10).** Real.\n\n",
        );
        writeFileSync(file("workbook.md"), graded);
      }
    },
    close: () => chapter(),
    draft: () => {
      writeFileSync(file("article.md"), DRAFT);
      const text = DRAFT.split("\n\n").slice(3).join("\n\n");
      change("workbook.md", "Nothing yet.", `[Quest 1]\n\n### The guard\n\n${text}`);
      change("workbook.md", /\[<section>\]\(.*?\)/, "The guard");
      change("workbook.md", /\[<one claim Claude wrote>\]\(.*?\)/, FACT);
      done("8\\. ");
    },
    talk: () => {
      if (goOn) {
        change(
          "workbook.md",
          "Go on below the share:** No",
          "Go on below the share:** Yes, 2030-01-15: it is fine",
        );
        return;
      }
      const old = "Claude wrote this line about the guard at the station.";
      change("workbook.md", old, `${TOLD}\n\n**Your words:** ${TOLD}`);
      change("article.md", old, TOLD);
    },
    "keep-it": () =>
      change("workbook.md", `**Your words:** ${TOLD}`, `**Your words:** ${TOLD}\n\n**Review:** OK`),
    codes: () => void run("approve.mjs", "--stamp"),
    claims: () => {
      if (/^Copy/.test(action)) {
        change("workbook.md", `\n\n${FACT}\n`, `\n\n${FACT}\n\n**Review:** OK\n`);
      } else change("workbook.md", /(?<=\| Every night train[^|]*\| )To review/, "OK");
    },
    placeholders: () => {
      change("workbook.md", "**Picture:** not made yet.", "**Picture:** a ring.");
      change("workbook.md", "**Caption:** not written yet.", "**Caption:** The loop.");
    },
    checks: () => change("workbook.md", /(?<=:\*\* )To check/, "Checked"),
    "to-verify": () => change("workbook.md", /^- <a claim/m, "- Checked: <a claim"),
    "read-aloud": () => change("workbook.md", /(?<=\| The guard[^|]*\| )To review/, "OK"),
    approve: () => void run("approve.mjs"),
    "close-reading": () => chapter(),
    "create-draft": () => {
      if (/to Ready/.test(action)) change("workbook.md", /^\| Not ready/m, "| Ready");
      else chapter("--created");
    },
  };
  expect(Object.keys(acts)).toContain(rule);
  acts[rule]();
}

describe("given an empty workbook, when each next step is done", () => {
  test.each([
    ["with their own words", false, 60],
    ["going on below the share", true, 0],
  ])(
    "%s, then it reaches 100% with one step at a time, and never goes back",
    (_, goOn, share) => {
      let progress = 0;
      const seen: string[] = [];
      for (let turn = 0; turn < 60; turn++) {
        const { next, numbers, at } = JSON.parse(run("numbers.mjs")) as {
          next: Next;
          at: string;
          numbers: { progress: { percent: number }; fromYou: { percent: number } };
        };
        expect(numbers.progress.percent).toBeGreaterThanOrEqual(progress);
        progress = numbers.progress.percent;
        expect(at).toContain(`${progress}% done`);
        const listed = LISTED.find(({ rule }) => rule === next.rule);
        expect([next.who, "either"]).toContain(listed?.who);
        if (next.who === "nobody") {
          expect(progress).toBe(100);
          expect(at).toContain("All 6 chapters are closed");
          expect(numbers.fromYou.percent >= 60).toBe(share === 60);
          expect(seen).toContain("talk");
          return;
        }
        const told = [next.where, next.time, next.see, next.reply];
        if (next.who === "person") expect(told.every(Boolean), next.action).toBe(true);
        seen.push(next.rule);
        act(next, goOn);
      }
      throw new Error(`no end: ${seen.join(" → ")}`);
    },
    60_000,
  );
});

test("given the order for a chat, then it names the rules of the script, in the same order", () => {
  expect(LISTED.map(({ rule }) => rule)).toEqual(ORDER);
});
