import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

import { articleNumbers } from "./article.mjs";
import { codeOf } from "./authorship.mjs";
import { nextLine, repair } from "./next.mjs";
import { CHECKS, GOLDEN } from "./publish.mjs";
import { ACCEPTED, sample } from "./sample.mjs";
import { chapterStatus } from "./workbook.mjs";

const TEMPLATE = readFileSync(path.join(import.meta.dirname, "..", "template.md"), "utf8");

type Options = Parameters<typeof sample>[0] & { draft?: string };
/** The next step of the invented article, whose OK already has its code. */
const next = async (options: Options = {}) => {
  const { workbook, article } = sample({
    review: `OK · code ${sample(options).code}`,
    ...options,
  });
  return (await articleNumbers(workbook, article + (options.draft ?? ""))).next;
};

const READING = ["Done", "In review", "Not ready"];
const checks = Object.values(CHECKS).map((label) => `- **${label}:** Checked`);
const claim = "\nA train is always late.\n";

describe("given a draft", () => {
  test.each<[string, Options, string, RegExp]>([
    ["an OK with no code", { review: "OK" }, "Claude", /code/],
    [
      "a passage edited after its OK",
      { review: `OK · code ${codeOf("No.")}` },
      "Claude",
      /To review/,
    ],
    ["a correction To review", { correction: "To review · 9/10 if accepted" }, "person", /Pick OK/],
    ["a correction Not OK", { correction: "Not OK · 9/10 if accepted" }, "person", /what is wrong/],
    [
      "a Not OK with its note",
      { correction: "Not OK · 9/10 if accepted too long" },
      "Claude",
      /"too long"/,
    ],
    ["an accepted correction under 8", { correction: "OK · 7/10 if accepted" }, "Claude", /8\/10/],
    ["a draft step not done", { steps: ["To do", "To do", "Not ready"] }, "Claude", /Draft tab/],
    ["a passage Not OK", { review: "Not OK" }, "person", /what is wrong with the passage "kepta/],
    ["an answer to keep", { review: "To review" }, "person", /Read your answer/],
    ["less than 60% from them", { said: 39 }, "person", /question 2 of 2.*"the opening"/],
    [
      "a claim to review",
      { said: 60, extra: claim, draft: claim },
      "person",
      /A train is always late/,
    ],
    ["a placeholder", { visuals: "- **Picture:** not made yet." }, "Claude", /not made yet/],
    ["a number not checked", { verify: checks.slice(1) }, "Claude", /Numbers have a source/],
    ["a shape not checked", { verify: checks.slice(0, 2) }, "Claude", /read for its shape/],
    [
      "a map they asked to change",
      { blueprint: "**Section map agreed:** No" },
      "person",
      /own job/,
    ],
    [
      "a line to verify",
      { verify: [...checks, "- Was it the last train?"] },
      "person",
      /Was it the last/,
    ],
    ["only the reading left", {}, "person", /Read the draft aloud/],
    ["every rule met", { steps: ["Done", "Done", "Not ready"] }, "Claude", /to Ready/],
    [
      "a release that is Ready",
      { steps: ["Done", "Done", "Ready"] },
      "person",
      /Create the draft on your platform/,
    ],
  ])(
    "when there is %s, then that is the next step, before the reading",
    async (_, options, who, action) => {
      const step = await next({ steps: READING, ...options });
      expect(step).toMatchObject({ who, action: expect.stringMatching(action) });
      expect(step.where).toBeTruthy();
      expect(Boolean(step.reply)).toBe(who === "person");
    },
  );

  test("when several things wait, then their words come first, then the claims, then the reading", async () => {
    const mess = { steps: READING, extra: claim, draft: claim, visuals: "not made yet" };
    expect((await next({ ...mess, said: 10 })).action).toContain("Answer question");
    expect((await next({ ...mess, said: 60 })).action).toContain("A train is always late");
    expect((await next({ ...mess, said: 60, extra: "", draft: "" })).action).toContain(
      "not made yet",
    );
  });

  test("when they decided to publish anyway, then nothing else comes first", async () => {
    const verify = ["- **Publish anyway:** Yes, 2030-01-15: the event is tonight"];
    expect((await next({ said: 10, verify, steps: READING })).action).toContain("to Ready");
    const step = await next({ said: 10, verify, steps: ["Done", "To do", "Ready"] });
    expect(step.action).toContain("Create the draft");
  });

  test("when no passage is left to ask about, then it asks for one more real moment", async () => {
    const { workbook } = sample({
      steps: READING,
      blueprint: "- **From you:** ready from 90%, great from 95%",
      said: 0,
      extra: "\n[Prompt A: table]\n",
    });
    const table = `\n| a | b |\n| --- | --- |\n| ${"one ".repeat(40)} | two |\n`;
    const read = await articleNumbers(
      workbook.replace(/\n(?:opena)[^]*?\*\*Review:\*\* To review\n/, "\n"),
      `${ACCEPTED}\n${table}`,
    );
    expect(read.talk.topics).toEqual([]);
    expect(read.next).toMatchObject({
      who: "person",
      action: expect.stringContaining("real moment"),
    });
  });
});

test("given a how-to article, then the blind test comes before the reading aloud, and only there", async () => {
  const line = (state: string) => ({
    steps: READING,
    verify: [...checks, `- **${GOLDEN}:** ${state}`],
  });
  expect(await next(line("To check"))).toMatchObject({
    who: "Claude",
    action: expect.stringContaining(GOLDEN),
  });
  expect((await next(line("Checked, 2030-01-15: 8/10, self-judged"))).action).toContain("aloud");
});

test("given a draft saved with its navigation bar, then the bar counts for no word", async () => {
  const { workbook, article } = sample();
  const bar = "[🏠 Workbook](#a) · [Chapter 1](#b) · **📄 Draft**\n\n";
  expect(await articleNumbers(workbook, bar + article)).toEqual(
    await articleNumbers(workbook, article),
  );
});

test("given a draft created on the platform, then all is done at 100%, with no link to wait for", async () => {
  const { workbook, article } = sample({ said: 10, steps: ["Done", "Done", "Done", "To do"] });
  const { next: step, numbers, at } = await articleNumbers(workbook, article);
  expect(step.who).toBe("nobody");
  expect(numbers.progress.percent).toBe(100);
  expect(at).toBe("100% done");
});

test("given less than 60% from them, when they chose to go on, then the share stays and the questions stop", async () => {
  const verify = [...checks, "- **Go on below the share:** Yes, 2030-01-15: it is fine"];
  const { workbook, article, code } = sample({ said: 10, verify, steps: READING });
  const read = await articleNumbers(workbook.replace("OK\n", `OK · code ${code}\n`), article);
  expect(read.next.rule).toBe("read-aloud");
  expect(read.numbers.fromYou.percent).toBeLessThan(60);
  expect(read.publish.missing.map(({ rule }) => rule)).toEqual(["Read aloud is done"]);
});

describe("given a post that is live", () => {
  const live = async (lessons?: string) => {
    const steps = ["Done", "Done", "Ready", ...(lessons ? [lessons] : [])];
    const { workbook, article, code } = sample({ steps });
    const text = workbook
      .replace("**Review:** OK", `**Review:** OK · code ${code}`)
      .replace(/(\| Ready .*\| )The post is live\./, "$1Live: https://example.com/post");
    return (await articleNumbers(text, article)).next;
  };

  test("when the lessons are not done, then they are the next step", async () => {
    expect(await live("To do")).toMatchObject({
      who: "person",
      action: expect.stringContaining("how this article went"),
    });
  });

  test("when the lessons are done, then it says that everything is done", async () => {
    expect(await live("Done")).toEqual({
      who: "nobody",
      action: expect.stringContaining("the post is live"),
      rule: "finished",
    });
  });

  test("when an older game plan has no lessons row, then all is done", async () => {
    expect(await live()).toMatchObject({
      who: "nobody",
    });
  });
});

test("given an older game plan with no read-aloud row, then Claude adds it", async () => {
  const { workbook, article, code } = sample({ steps: READING });
  const older = workbook
    .replace(/\| In review \| 8\..*\n/, "")
    .replace("**Review:** OK", `**Review:** OK · code ${code}`);
  const { next: step } = await articleNumbers(older, article);
  expect(step).toMatchObject({ who: "Claude", action: expect.stringContaining('"Read aloud"') });
});

describe("given the template, filled step by step", () => {
  const done = (text: string, ...steps: number[]) =>
    steps.reduce((all, at) => all.replace(new RegExp(`To do( +\\| ${at}\\.)`), "Done$1"), text);
  const started = TEMPLATE.replace(/\*\*Length:\*\*.*/, "**Length:** 60-120 words").replace(
    "agreed:** No",
    "agreed:** Yes, 2030-01-15",
  );
  const filled = started
    .replace("> Write here.", "> I waited.")
    .replace(/> Example 1: write here\.[^]*?write here\./, "> Trains.");
  /** Chapters 1 to `at - 1` closed, and `at` open. */
  const open = (text: string, at: number) =>
    text.replace(
      /^(\| (\d)\. .*\| )(?:Open|Opens after chapter \d)( *\|)$/gm,
      (_, row, n, end) => `${row}${chapterStatus(Number(n), at)}${end}`,
    );
  const pasted = filled.replace("> Paste here.", '> { "runs": 3 }');
  const graded = pasted.replace(
    /> (I waited|Trains)\./g,
    "**Your grade: 9/10 (pass is 8/10).** Good.\n\n> $1.",
  );

  const golden = graded.replace(
    "> Write here.",
    "**Your grade: 9/10 (pass is 8/10).** Good.\n\n> Wait less.",
  );

  test.each([
    ["new", started, "Claude", "First snapshot"],
    ["saved", done(started, 2), "Claude", "close it, and open chapter 2"],
    ["in chapter 2", open(done(started, 2), 2), "person", "Write your answer, then the 1 after it"],
    [
      "with a map they have not agreed to",
      done(started, 2).replace("agreed:** Yes", "agreed:** Not yet"),
      "person",
      "each section has its own job",
    ],
    [
      "older, graded and with no map",
      done(graded, 2).replace(/^\*\*Section map agreed.*$/m, ""),
      "Claude",
      "Write the section map",
    ],
    ["in chapter 2, filled", open(done(filled, 2), 2), "Claude", "Grade every box"],
    ["in chapter 2, passing", open(done(graded, 2), 2), "Claude", "open chapter 3"],
    [
      "in chapter 3, with a box left in 2",
      open(done(started, 2, 5), 3),
      "person",
      "Write your answer",
    ],
    [
      "in chapter 3, after an accepted chapter 2",
      open(done(graded.replace('> { "runs": 3 }', "> Paste here."), 2), 3),
      "person",
      "Start each prompt",
    ],
    [
      "in chapter 3, its prompts running",
      open(done(graded.replace('> { "runs": 3 }', "> Paste here."), 2, 5), 3),
      "person",
      "Paste the JSON output of Prompt A",
    ],
    ["in chapter 3, with its data", open(done(graded, 2, 5), 3), "Claude", "open chapter 4"],
    ["in chapter 5", open(done(golden, 2, 5), 5), "Claude", "Write the linking text"],
    [
      "with two chapters open",
      started.replace(/Opens after chapter 1/, "Open"),
      "Claude",
      'Set chapter 2 to "Opens after chapter 1"',
    ],
    [
      "with no box",
      done(started, 2).replace(/^\*\*Your answer\.\*\*/gm, ""),
      "Claude",
      "Add the quest boxes",
    ],
  ])("when it is %s, then the next step is the one of that phase", async (_, text, who, action) => {
    const { next: step } = await articleNumbers(text);
    expect(step).toMatchObject({ who, action: expect.stringContaining(action) });
  });
});

test("given a next step, then its line says who, what, where and what to write back", async () => {
  expect(nextLine(await next({ steps: READING }))).toBe(
    "Next step: you: Read the draft aloud, from the title to the last line · where: the Draft tab · time: 5 min · then you see: each remark fixed in the draft, or the chapter closed · write back: all you would change, or `I am satisfied`",
  );
  expect(nextLine(repair("no length"))).toMatch(/^Next step: Claude: Fix this.*no length/);
});
