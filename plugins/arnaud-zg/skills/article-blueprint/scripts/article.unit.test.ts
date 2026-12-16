import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

import { articleNumbers } from "./article.mjs";
import { codeOf } from "./authorship.mjs";
import { CHECKS } from "./publish.mjs";
import { sample } from "./sample.mjs";

const page = (name: string) => readFileSync(path.join(import.meta.dirname, "..", name), "utf8");
const read = (options?: Parameters<typeof sample>[0]) => {
  const { workbook, article } = sample(options);
  return articleNumbers(workbook, article);
};

describe("given a saved workbook and draft", () => {
  test("when they are read, then the five numbers come from them, and the same files give the same answer", async () => {
    const { numbers } = await read();
    expect(numbers.grade).toEqual({ value: 9, pending: undefined, passing: 1, boxes: 1 });
    expect(numbers.progress).toEqual({ percent: 67, done: 2, steps: 3 });
    expect(numbers.words).toMatchObject({ value: 100, ok: 30, great: 60, most: 120 });
    expect(numbers.minutes).toMatchObject({ value: 1, ok: 1, great: 1, most: 1 });
    expect(numbers.humanChecked).toMatchObject({ percent: 60, total: 100 });
    expect(await read()).toEqual(await read());
  });

  test("when the words are split, then the four parts stay apart and add up to the Words box", async () => {
    const { humanChecked, words } = (await read()).numbers;
    const { exact, reworded, reviewed, unreviewed } = humanChecked;
    expect({ exact, reworded, reviewed, unreviewed }).toEqual({
      exact: 11,
      reworded: 9,
      reviewed: 40,
      unreviewed: 40,
    });
    expect(exact + reworded + reviewed + unreviewed).toBe(words.value);
  });

  test.each([
    [39, 59, "Draft", 1, 11],
    [40, 60, "Good enough", 0, 10],
    [49, 69, "Good enough", 0, 1],
    [50, 70, "Great", 0, 0],
  ])(
    "when %i of Claude's 80 words are OK, then it is %i%% checked and %s",
    async (reviewed, percent, level, toReady, toGreat) => {
      const { numbers, level: reached, publish } = await read({ reviewed });
      expect(numbers.humanChecked).toMatchObject({ percent, toReady, toGreat });
      expect(reached.name).toBe(level);
      expect(publish.ready).toBe(percent >= 60);
    },
  );

  test("when the person sets their own shares, then the levels follow", async () => {
    const line = "- **Human-checked:** ready from 50%, great from 60%";
    const { numbers, level } = await read({ blueprint: line });
    expect(numbers.humanChecked).toMatchObject({ ready: 50, great: 60 });
    expect(level.name).toBe("Great");
  });

  test("when there is no draft yet, then nothing is counted and nothing fails", async () => {
    const { workbook } = sample({ steps: ["To do", "To do", "Not ready"] });
    const { numbers, level } = await articleNumbers(workbook);
    expect(numbers.words.value).toBe(0);
    expect(numbers.humanChecked.percent).toBe(0);
    expect(level.line).toBe("🥚 Draft ▰▱▱▱ 1/4 · next: Words");
  });
});

describe("given an OK on a passage", () => {
  test("when it has no code yet, then it counts and the script gives its code", async () => {
    const { code } = sample();
    expect((await read()).review.stamp).toEqual([expect.objectContaining({ code })]);
  });

  test("when its code is the one of its text, then it counts", async () => {
    const { review, numbers } = await read({ review: `OK · code ${sample().code}` });
    expect(numbers.humanChecked.reviewed).toBe(40);
    expect(review.stamp).toEqual([]);
  });

  test("when the passage was edited after it, then it no longer counts and is named", async () => {
    const { numbers, review } = await read({ review: `OK · code ${codeOf("Another text.")}` });
    expect(numbers.humanChecked).toMatchObject({ reviewed: 0, percent: 20 });
    expect(review.changedAfterOk).toHaveLength(1);
    expect(review.toReady[0]).toMatchObject({ state: "changed" });
  });

  test("when only the draft was edited, then the new words are not counted as checked", async () => {
    const { workbook, article } = sample();
    const edited = article.replace("kepta ", "rather ");
    const { numbers, warnings } = await articleNumbers(workbook, edited);
    expect(numbers.humanChecked.reviewed).toBe(0);
    expect(warnings.join()).toContain("in the draft, but not in the workbook");
  });

  test("when the passage is in their words, then it counts as theirs, not as reviewed AI text", async () => {
    const { workbook, article, first } = sample();
    const theirs = workbook.replace(
      "**Review:** OK",
      `**Review:** OK\n\n**Your words:** ${first.split(" ").slice(0, 10).join(" ")}`,
    );
    const { humanChecked } = (await articleNumbers(theirs, article)).numbers;
    expect(humanChecked).toMatchObject({ exact: 21, reworded: 39, reviewed: 0, unreviewed: 40 });
  });
});

test("given headings, a caption, a list and a table from a prompt, then each one follows its own passage's review", async () => {
  const extra = `
### A heading

- one way
- two ways

**Review:** OK

[Prompt A: table]

**Review:** Not OK
`;
  const { workbook, article } = sample({ extra });
  const draft = `${article}\n## A heading\n\n- one way\n- two ways\n\n![x](a.png)\n\n*A small caption*\n\n| Day | Wait |\n| --- | --- |\n| Mon | 9 |\n`;
  const { numbers, warnings, publish } = await articleNumbers(workbook, draft);
  // 2 of the heading, 4 of the list and 3 of its caption are checked; the 4 of the table are not.
  expect(numbers.humanChecked).toMatchObject({ reviewed: 49, unreviewed: 44, total: 113 });
  expect(warnings.join()).not.toContain("not in the workbook");
  expect(publish.missing.map(({ rule }) => rule)).toContain("No passage is Not OK");
});

test("given passages of each kind, then the review starts with numbers, then their stories, then bold claims", async () => {
  const kinds = [
    "Plain words that only link one part with another part.",
    "Trains are always late when the weather turns cold outside.",
    "My own nights on that bench taught me to wait.",
    "It took 9 hours to get home from the last stop.",
  ];
  const { workbook, article } = sample({
    reviewed: 50,
    extra: `\n${kinds.map((one) => `${one}\n\n**Review:** To review\n`).join("\n")}`,
  });
  const { review } = await articleNumbers(workbook, `${article}\n${kinds.join("\n\n")}\n`);
  const list = [...review.toReady, ...review.toGreat].map(({ why }) => why);
  expect(list.slice(0, 3)).toEqual([
    "a claim with a number",
    "your own story or opinion",
    "a reader could contradict it",
  ]);
});

describe("given a value that cannot be read", () => {
  test.each([
    ["a box with no grade after the exam", { grade: "" }, /Your grade: <n>\/10.*Quest 1/],
    ["no length", { length: "" }, /\*\*Length:\*\*/],
    ["a step in no known state", { steps: ["Maybe", "Done", "Ready"] }, /7\. Full draft/],
    ["an unknown review of a passage", { review: "Fine" }, /the review under/],
    ["an unknown review of a box", { correction: "Fine" }, /the review of Quest 1/],
    ["shares that make no sense", { blueprint: "- **Human-checked:** a lot" }, /Human-checked/],
  ])("when there is %s, then it stops and names the line", async (_, options, line) => {
    await expect(read(options)).rejects.toThrow(line);
  });

  test("when the draft is done but not saved, then it stops rather than count 0", async () => {
    await expect(articleNumbers(sample().workbook)).rejects.toThrow("article.md");
  });

  test("when there is no game plan, then it stops", async () => {
    await expect(articleNumbers("# Trains\n")).rejects.toThrow("game plan");
  });
});

describe("given the rules to publish", () => {
  const checks = Object.values(CHECKS).map((label) => `- **${label}:** Checked`);

  test("when all of them hold, then the article is ready", async () => {
    const { publish } = await read();
    expect(publish.ready).toBe(true);
    expect(publish.missing).toEqual([]);
    expect(publish.rules).toHaveLength(8);
  });

  test.each([
    ["Every quest box is accepted at 8 or more", { correction: "To review · 9/10 if accepted" }],
    ["Every quest box is accepted at 8 or more", { correction: "OK · 7/10 if accepted" }],
    ["At least 60% is human-checked", { reviewed: 39 }],
    ["Read aloud is done", { steps: ["Done", "In review", "Not ready"] }],
    ["No placeholder is left", { visuals: "- **Picture:** not made yet." }],
    ["Nothing is left to verify", { verify: [...checks, "- Was it really the last train?"] }],
    [CHECKS.sources, { verify: checks.slice(1) }],
    [CHECKS.pictures, { verify: [checks[0], `- **${CHECKS.pictures}:** To check`] }],
  ])("when %j does not hold, then only that one is missing", async (rule, options) => {
    const { publish } = await read({ ...options });
    expect(publish.ready).toBe(false);
    // An accepted box that is not accepted any more also takes its words out of the share.
    expect(publish.missing.map((one) => one.rule)).toContain(rule);
    if (!rule.startsWith("Every")) expect(publish.missing).toHaveLength(1);
  });

  test("when a passage is Not OK, then it is missing even if enough is checked", async () => {
    const extra = "\nNot in the draft.\n\n**Review:** Not OK\n";
    const { publish } = await read({ extra });
    expect(publish.missing.map(({ rule }) => rule)).toEqual(["No passage is Not OK"]);
  });

  test.each(["[Image to add: the loop]", "\\[Image: cover photo\\]", "[Credit: to find]"])(
    "when the draft holds %j, then a placeholder is left",
    async (placeholder) => {
      const { workbook, article } = sample({ reviewed: 60 });
      const { publish } = await articleNumbers(workbook, `${article}\n${placeholder}\n`);
      expect(publish.missing.map(({ rule }) => rule)).toEqual(["No placeholder is left"]);
    },
  );

  test("when a line of section 6 is closed, then it is not left to verify", async () => {
    const { publish } = await read({ verify: [...checks, "- Checked: it was the last train"] });
    expect(publish.ready).toBe(true);
  });

  test("when several are missing, then the shortest fix comes first", async () => {
    const { publish } = await read({
      reviewed: 39,
      verify: [...checks, "- One?", "- Two?", "- Three?"],
    });
    expect(publish.missing.map(({ rule }) => rule)).toEqual([
      "At least 60% is human-checked",
      "Nothing is left to verify",
    ]);
  });

  test("when they decide to publish anyway, then the decision is kept and ready stays false", async () => {
    const steps = ["Done", "Done", "Ready"];
    const decided = [...checks, "- **Publish anyway:** Yes, 2030-01-15: the event is tonight"];
    const { publish, warnings } = await read({ reviewed: 10, verify: decided, steps });
    expect(publish.ready).toBe(false);
    expect(publish.decision).toContain("the event is tonight");
    expect(warnings.join()).not.toContain("says Ready");
    const silent = await read({ reviewed: 10, steps });
    expect(silent.warnings.join()).toContain("says Ready");
  });
});

test("given the template, then it holds the lines the scripts read", () => {
  const template = page("template.md");
  for (const label of Object.values(CHECKS)) expect(template).toContain(`**${label}:** To check`);
  expect(template).toContain("**Publish anyway:** No");
  expect(template).toContain("**Human-checked:** ready from 60%, great from 70%");
  expect(page("draft.md")).toContain("**Review:** To review");
});
