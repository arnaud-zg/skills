import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

import { articleNumbers } from "./article.mjs";
import { codeOf } from "./authorship.mjs";
import { CHECKS } from "./publish.mjs";
import { ACCEPTED, sample } from "./sample.mjs";
import { wholeTemplate } from "./template.mjs";
import { parseWorkbook } from "./workbook.mjs";

const page = (name: string) => readFileSync(path.join(import.meta.dirname, "..", name), "utf8");
const read = (options?: Parameters<typeof sample>[0] & { draft?: string }) => {
  const { workbook, article } = sample(options);
  return articleNumbers(workbook, article + (options?.draft ?? ""));
};

describe("given a saved workbook and draft", () => {
  test("when they are read, then the five numbers come from them, and the same files give the same answer", async () => {
    const { numbers } = await read();
    expect(numbers.grade).toEqual({ value: 9, pending: undefined, passing: 1, boxes: 1 });
    expect(numbers.progress).toEqual({ percent: 67, done: 2, steps: 3 });
    expect(numbers.words).toMatchObject({ value: 100, ok: 30, great: 60, most: 120 });
    expect(numbers.minutes).toMatchObject({ value: 1, ok: 1, great: 1, most: 1 });
    expect(numbers.fromYou).toMatchObject({ percent: 60, total: 100 });
    expect(await read()).toEqual(await read());
  });

  test("when the words are split, then the four parts stay apart and add up to the Words box", async () => {
    const { fromYou, words } = (await read()).numbers;
    const { exact, reworded, reviewed, unreviewed } = fromYou;
    expect({ exact, reworded, reviewed, unreviewed }).toEqual({
      exact: 51,
      reworded: 9,
      reviewed: 0,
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
    "when they said %i of the 80 other words, then %i%% is from them and it is %s",
    async (said, percent, level, toReady, toGreat) => {
      const { numbers, level: reached, publish } = await read({ said });
      expect(numbers.fromYou).toMatchObject({ percent, toReady, toGreat });
      expect(reached.name).toBe(level);
      expect(publish.ready).toBe(percent >= 60);
    },
  );

  test("when the person sets their own shares, then the levels follow", async () => {
    const line = "- **From you:** ready from 50%, great from 60%";
    const { numbers, level } = await read({ blueprint: line });
    expect(numbers.fromYou).toMatchObject({ ready: 50, great: 60 });
    expect(level.name).toBe("Great");
  });

  test("when there is no draft yet, then nothing is counted and nothing fails", async () => {
    const { workbook } = sample({ steps: ["To do", "To do", "Not ready"] });
    const { numbers, level } = await articleNumbers(workbook);
    expect(numbers.words.value).toBe(0);
    expect(numbers.fromYou.percent).toBe(0);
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
    expect(numbers.fromYou.percent).toBe(60);
    expect(review.stamp).toEqual([]);
  });

  test("when the passage was edited after it, then it no longer counts and waits for a new yes", async () => {
    const { numbers, review, talk } = await read({ review: `OK · code ${codeOf("Another.")}` });
    expect(numbers.fromYou.percent).toBe(20);
    expect(review.changedAfterOk).toHaveLength(1);
    expect(talk.toKeep).toHaveLength(1);
  });

  test("when only the draft was edited, then the new words are not from the person", async () => {
    const { workbook, article } = sample();
    const edited = article.replace("kepta ", "rather ");
    const { numbers, warnings } = await articleNumbers(workbook, edited);
    expect(numbers.fromYou.percent).toBe(20);
    expect(warnings.join()).toContain("in the draft, but not in the workbook");
  });

  test("when it is on AI text, then it shows as reviewed and does not count towards the 60%", async () => {
    const { numbers, publish } = await read({ words: "" });
    expect(numbers.fromYou).toMatchObject({ exact: 11, reworded: 9, reviewed: 40, percent: 20 });
    expect(publish.missing.map(({ rule }) => rule)).toEqual(["At least 60% is from the person"]);
  });

  test("when the text is much longer than what they said, then the script says so", async () => {
    const { warnings } = await read({ words: "**Your words:** kepta keptb, I think" });
    expect(warnings.join()).toContain("longer than what they said");
  });
});

/** Sections of one or more passages, each with a number of words, after a quest of 20. */
function talks(sections: string[][]) {
  const extra = sections.map(
    (passages, at) => `\n### Part ${"ABCDEFGHIJ"[at]}\n\n${passages.join("\n\n")}\n`,
  );
  const { workbook } = sample({ extra: extra.join(""), said: 0 });
  const draft = `${ACCEPTED}\n${extra.join("").replace(/^\*\*(Your words|Review|Checked).*$/gm, "")}`;
  return articleNumbers(workbook, draft);
}
const story = (size: number, id: string) => ["I", ...Array(size - 1).fill(`story${id}`)].join(" ");

describe("given Claude's passages with the person's stories", () => {
  test("when they are grouped, then neighbours of a section are one topic, the most words first, and it stops at 60%", async () => {
    const { talk } = await talks([
      [story(10, "a")],
      [story(20, "b"), story(20, "c")],
      ["Plain words that link."],
      [story(30, "d")],
    ]);
    expect(talk).toMatchObject({ target: 60, answered: 0, of: 2, reaches: true });
    expect(talk.topics.map(({ section, words }) => [section, words])).toEqual([
      ["Part B", 40],
      ["Part D", 30],
    ]);
    expect(talk.topics[0].passages).toHaveLength(2);
    expect(talk.topics.at(-1)?.share).toBeGreaterThanOrEqual(60);
  });

  test("when one section is long, then it is cut into several topics", async () => {
    const long = ["a", "b", "c", "d"].map((id) => story(80, id));
    const { talk } = await talks([long]);
    expect(talk.topics.map(({ words }) => words)).toEqual([160, 160]);
  });

  test("when there are many small sections, then there are never more than 7 topics", async () => {
    const { talk } = await talks([..."abcdefghij"].map((id) => [story(40, id)]));
    expect(talk.topics).toHaveLength(7);
    expect(talk.reaches).toBe(true);
  });

  test("when the stories are not enough, then the other passages are asked about too", async () => {
    const { talk } = await talks([[story(5, "a")], [Array(60).fill("plain").join(" ")]]);
    expect(talk.topics[0]).toMatchObject({ section: "Part B", words: 60 });
  });

  test("when they stopped halfway, then the next question follows the ones answered", async () => {
    const said = story(40, "a");
    const sections = [[story(40, "b")], [story(30, "c")], [story(30, "d")]];
    const before = await talks([[said], ...sections]);
    const { talk } = await talks([
      [`${said}\n\n**Your words:** ${said}\n\n**Review:** OK`],
      ...sections,
    ]);
    expect(before.talk).toMatchObject({ answered: 0, of: 3 });
    expect(talk).toMatchObject({ answered: 1, of: 3 });
    expect(talk.topics[0].section).toBe("Part B");
  });

  test("when an answer has no yes yet, then it does not count and is the one to show first", async () => {
    const said = story(40, "a");
    const { talk, numbers } = await talks([
      [`${said}\n\n**Your words:** ${said}`],
      [story(40, "b")],
    ]);
    expect(numbers.fromYou.exact + numbers.fromYou.reworded).toBe(20);
    expect(talk).toMatchObject({ answered: 0, toKeep: [expect.stringContaining("I storya")] });
    expect(talk.topics.map(({ section }) => section)).toEqual(["Part B"]);
  });

  test("when 60% is reached, then the topics aim for 70%", async () => {
    expect((await read()).talk.target).toBe(70);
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
  // 2 of the heading, 4 of the list and 3 of its caption are reviewed; the 4 of the table are not.
  expect(numbers.fromYou).toMatchObject({ reviewed: 9, unreviewed: 44, total: 113 });
  expect(warnings.join()).not.toContain("not in the workbook");
  expect(publish.missing.map(({ rule }) => rule)).toContain("No passage is Not OK");
});

describe("given a picture's credit", () => {
  const credit = "Photo by [Jo Doe](https://example.com/@jo) on [Unsplash](https://example.com/p).";
  const parts = async (caption: string, visuals = "") => {
    const { numbers, warnings } = await read({ visuals, draft: `\n![x](a.png)\n\n${caption}\n` });
    expect(warnings.join()).not.toContain("not in the workbook");
    return { ...numbers.fromYou, words: numbers.words.value };
  };

  test.each([`*${credit}*`, credit, "_Photo by Jo Doe on Wikimedia Commons_"])(
    "when the caption is only %j, then the share does not change",
    async (caption) => {
      expect(await parts(caption)).toMatchObject({ percent: 60, total: 100, unreviewed: 40 });
    },
  );

  test("when the caption says more, then only the rest counts, and the Words box keeps every word", async () => {
    const all = await parts(`*Every night has its trains. ${credit}*`);
    expect(all).toMatchObject({ total: 105, unreviewed: 45, words: 111 });
  });

  test("when the caption is known from the Visuals only, then its credit is left out too", async () => {
    const caption = `A cold bench. ${credit}`;
    expect(await parts(caption, caption)).toMatchObject({ total: 103 });
  });

  test("when a caption talks about a photo with no credit, then every word counts", async () => {
    expect(await parts("*A photo by the window on a cold day*")).toMatchObject({ total: 109 });
  });
});

describe("given Claude's passages that claim something", () => {
  const claims = ["a", "b", "c", "d", "e", "f"].map((id) => `It took ${id.repeat(3)} 9 hours.`);
  const check = async (marks: string[] = []) => {
    const { review, publish } = await talks([
      ["Trains are always late.", ...claims.map((one, at) => `${one}${marks[at] ?? ""}`)],
      ["Plain words that link."],
    ]);
    return { ...review, blocked: publish.missing.some(({ rule }) => rule.includes("claims")) };
  };

  test("when there are many, then at most 5 are asked, numbers first, and plain text is only read once", async () => {
    const { check: asked, readOnce, blocked } = await check();
    expect(asked).toHaveLength(5);
    expect(new Set(asked.map(({ why }) => why))).toEqual(new Set(["a claim with a number"]));
    expect(readOnce).toContain("Plain words that link.");
    expect(blocked).toBe(true);
  });

  test("when 5 are settled, agreed, said their way or cut, then nothing more is asked", async () => {
    const ok = "\n\n**Review:** OK";
    const way =
      "\n\n**Your words:** it took 9 hours\n\n**Review:** OK\n\n**Checked with you:** your way";
    const cut = "\n\n**Checked with you:** cut";
    expect((await check([ok, way])).check).toHaveLength(3);
    const { check: asked, blocked } = await check([ok, ok, way, way + cut]);
    expect(asked).toEqual([]);
    expect(blocked).toBe(false);
  });
});

describe("given a value that cannot be read", () => {
  test.each([
    ["a box with no grade after the exam", { grade: "" }, /Your grade: <n>\/10.*Quest 1/],
    ["no length", { length: "" }, /\*\*Length:\*\*/],
    ["a step in no known state", { steps: ["Maybe", "Done", "Ready"] }, /7\. Full draft/],
    ["an unknown review of a passage", { review: "Fine" }, /the review under/],
    ["an unknown review of a box", { correction: "Fine" }, /the review of Quest 1/],
    ["shares that make no sense", { blueprint: "- **From you:** a lot" }, /From you/],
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
    expect(publish.rules).toHaveLength(10);
  });

  test.each([
    ["Every quest box is accepted at 8 or more", { correction: "To review · 9/10 if accepted" }],
    ["Every quest box is accepted at 8 or more", { correction: "OK · 7/10 if accepted" }],
    ["At least 60% is from the person", { said: 39 }],
    [
      "Claude's claims are reviewed",
      { said: 60, extra: "\nA train is always late.\n", draft: "\nA train is always late.\n" },
    ],
    ["Read aloud is done", { steps: ["Done", "In review", "Not ready"] }],
    ["No placeholder is left", { visuals: "- **Picture:** not made yet." }],
    ["Nothing is left to verify", { verify: [...checks, "- Was it really the last train?"] }],
    [CHECKS.sources, { verify: checks.slice(1) }],
    [CHECKS.pictures, { verify: [checks[0], `- **${CHECKS.pictures}:** To check`, checks[2]] }],
    [CHECKS.shape, { verify: checks.slice(0, 2) }],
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
      const { workbook, article } = sample({ said: 60 });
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
      said: 39,
      verify: [...checks, "- One?", "- Two?", "- Three?"],
    });
    expect(publish.missing.map(({ rule }) => rule)).toEqual([
      "At least 60% is from the person",
      "Nothing is left to verify",
    ]);
  });

  test("when they decide to publish anyway, then the decision is kept and ready stays false", async () => {
    const steps = ["Done", "Done", "Ready"];
    const decided = [...checks, "- **Publish anyway:** Yes, 2030-01-15: the event is tonight"];
    const { publish, warnings } = await read({ said: 10, verify: decided, steps });
    expect(publish.ready).toBe(false);
    expect(publish.decision).toContain("the event is tonight");
    expect(warnings.join()).not.toContain("says Ready");
    const silent = await read({ said: 10, steps });
    expect(silent.warnings.join()).toContain("says Ready");
  });
});

test("given the template, then it holds the lines the scripts read", () => {
  const template = wholeTemplate();
  for (const label of Object.values(CHECKS)) expect(template).toContain(`**${label}:** To check`);
  expect(template).toContain("**Publish anyway:** No");
  expect(template).toContain("**From you:** ready from 60%, great from 70%");
  for (const line of ["**Your words:**", "**Review:** OK", "**Checked with you:** cut"]) {
    expect(page("review.md")).toContain(line);
  }
});

describe("given a golden path prefilled from their words", () => {
  const said = "I pack my bag the evening before so that nothing is left behind";
  const idea = "keep one warm jumper near you because the carriage gets cold at night";
  const more = "then write it down";
  const list = `- ${said}, ${more}.\n- ${idea}.`;
  const answer = (text: string, review: string) => `> ${text}.\n\n**Review:** ${review}\n`;
  /** The answers come last, in their own chapter. */
  const golden = async (answers: string, options: Parameters<typeof sample>[0] = {}) => {
    const { workbook, article } = sample({ ...options, extra: `\n${list}\n` });
    const chapter = `\n# Chapter 4: your golden path\n\n### 1. When?\n\n${answers}`;
    return articleNumbers(workbook + chapter, `${article}\n${list}\n`);
  };
  const before = { exact: 51, reworded: 9, reviewed: 0, unreviewed: 70 };

  test.each([
    ["OK · from Quest 1", { ...before, reworded: 22, unreviewed: 57 }],
    ["To review · from Quest 1", before],
    ["Not OK", before],
  ])(
    "when the answer is %s, then only an OK makes its words theirs, and the rest stays Claude's",
    async (review, parts) => {
      expect((await golden(answer(said, review))).numbers.fromYou).toMatchObject(parts);
    },
  );

  test.each([
    ["its heading", `### Rules (Claude suggestion)\n\n${answer(idea, "OK")}`],
    ["a heading above", `### Rules (Claude suggestion)\n\n#### One\n\n${answer(idea, "OK")}`],
    ["a line above", `_(Claude suggestion)_\n\n${answer(idea, "OK")}`],
    ["its review", answer(idea, "OK (Claude suggestion)")],
  ])(
    "when %s says it is a suggestion, then an OK makes it reviewed, never theirs",
    async (_, text) => {
      const { numbers } = await golden(text);
      expect(numbers.fromYou).toMatchObject({ ...before, reviewed: 13, unreviewed: 57 });
    },
  );

  test("when a suggestion comes before an answer, then it does not mark the answer", async () => {
    const both = `### Rules (Claude suggestion)\n\n${answer(idea, "OK")}\n### 2. What?\n\n${answer(said, "OK")}`;
    const { fromYou } = (await golden(both)).numbers;
    expect(fromYou).toMatchObject({ ...before, reworded: 22, reviewed: 13, unreviewed: 44 });
  });

  test("when fewer than 8 words in a row are shared, then they stay Claude's", async () => {
    const short = said.split(" ").slice(0, 7).join(" ");
    expect((await golden(answer(short, "OK"))).numbers.fromYou).toMatchObject(before);
  });

  test("when an answer waits, or is Not OK, then it is the next step", async () => {
    const reviewed = { review: `OK · code ${sample().code}` };
    expect((await golden(answer(said, "To review"), reviewed)).next).toMatchObject({
      who: "person",
      action: expect.stringContaining("under each answer, 1 left"),
    });
    expect((await golden(answer(said, "Not OK"), reviewed)).next.who).toBe("person");
    const noted = await golden(`${answer(said, "Not OK")}\nToo formal.\n`, reviewed);
    expect(noted.next).toMatchObject({
      who: "Claude",
      action: expect.stringContaining('"Too formal."'),
    });
  });

  test("when a review is no known state, then it stops and names the answer", async () => {
    await expect(golden(answer(said, "Maybe"))).rejects.toThrow('the review of "1. When?"');
  });
});

describe("given the share if every part is OK", () => {
  const ifAllOk = async (options: Parameters<typeof sample>[0]) =>
    (await read(options)).numbers.fromYou;

  test.each(["To review", "Not OK", `OK · code ${codeOf("Another.")}`])(
    "when their answer is %s, then it counts in that share only, and Claude's text in none",
    async (review) => {
      expect(await ifAllOk({ review })).toMatchObject({ percent: 20, ifAllOk: 60 });
    },
  );

  test("when no passage has their words, then an OK everywhere changes nothing", async () => {
    expect(await ifAllOk({ review: "To review", words: "" })).toMatchObject({
      percent: 20,
      ifAllOk: 20,
    });
  });

  test("when all is OK already, then both shares are the same", async () => {
    expect(await ifAllOk({})).toMatchObject({ percent: 60, ifAllOk: 60 });
  });
});

describe("given the read-aloud chapter's rows", () => {
  const step = async (part: string, claim: string, note = "") => {
    const row = (head: string, name: string, review: string) =>
      `| ${head} | Review | What is wrong |\n| --- | --- | --- |\n| [${name}](https://claude.ai/artifact/Doc#tab-1.block.2) | ${review} | ${note} |\n`;
    const { workbook, article } = sample({
      steps: ["Done", "In review", "Not ready"],
      review: `OK · code ${sample().code}`,
    });
    const rows = `\n${row("Part of the draft", "Opening", part)}\n${row("What the article says", "It was late", claim)}`;
    return (await articleNumbers(workbook + rows, article)).next;
  };

  test("when a row links to its place in the draft, then it is named by its text", async () => {
    expect((await step("Not OK", "OK")).where).toBe('the row "Opening"');
  });

  test.each([
    ["To review", "To review", "", "person", "each claim is true"],
    ["To review", "OK", "", "person", "one part at a time"],
    ["OK", "OK", "", "Claude", "approve.mjs"],
    ["Not OK", "OK", "too long", "Claude", '"too long"'],
    ["OK", "Not OK", "", "person", "what is wrong"],
  ])(
    "when the part is %s and the claim %s, with the note %j, then the next step is %s's",
    async (part, claim, note, who, action) => {
      expect(await step(part, claim, note)).toMatchObject({
        who,
        action: expect.stringContaining(action),
      });
    },
  );
});

test("given a claims table all OK and a claim still open in the article, then Claude copies the OK", async () => {
  const claim = "\nA train is always late.\n";
  const { workbook, article } = sample({ said: 60, extra: claim, review: "OK" });
  const { code } = sample({ said: 60 });
  const table = `\n| What the article says | Review | What is wrong |\n| --- | --- | --- |\n| It is late | OK | |\n`;
  const coded = workbook.replace("**Review:** OK", `**Review:** OK · code ${code}`);
  expect((await articleNumbers(coded + table, article + claim)).next).toMatchObject({
    who: "Claude",
    action: expect.stringContaining("Copy each OK"),
  });
});

test("given the samples of chapters.md and the template, then the script reads their answers and rows", () => {
  const sampled = /^```markdown\n([\s\S]*?)^```$/m.exec(page("chapters.md"))?.[1] ?? "";
  const { answers } = parseWorkbook(sampled);
  expect(answers.map(({ review, suggested }) => [review, suggested])).toEqual([
    ["To review", false],
    ["To review", true],
  ]);
  const { rows } = parseWorkbook(wholeTemplate());
  expect(rows.map(({ kind, review }) => [kind, review])).toEqual([
    ["part", "To review"],
    ["claim", "To review"],
  ]);
});

test("given a linking text in Claude's material, then it is counted as in a workbook of one tab", async () => {
  const { workbook, article } = sample();
  const list = "# Trains\n\n| Chapter | Status |\n| --- | --- |\n| 1. All | Open |\n";
  const at = workbook.indexOf("## 6. Still to verify");
  const plan = workbook.slice(workbook.indexOf("## 0."), workbook.indexOf("## 1."));
  const chapter = workbook.slice(workbook.indexOf("## 1."), at);
  const material = `# 📦 Material for Claude\n\nYou have nothing to do here.\n\n${plan}${workbook.slice(at)}`;
  const split = await articleNumbers(`${list}\n# Chapter 1: all\n\n${chapter}${material}`, article);
  expect(split.numbers).toEqual((await articleNumbers(workbook, article)).numbers);
  expect(split.warnings).toEqual([]);
  await expect(articleNumbers(`${list}\n# Chapter 1: all\n\n${chapter}`, article)).rejects.toThrow(
    "Material for Claude",
  );
});
