import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

import { wholeTemplate } from "./template.mjs";
import {
  COLUMNS,
  isDone,
  isMaterial,
  parseWorkbook,
  PASS_MARK,
  RELEASES,
  REVIEWS,
  score,
  section,
  SECTIONS,
  STATES,
  withoutBar,
  withoutHead,
} from "./workbook.mjs";

const page = (name: string) => readFileSync(path.join(import.meta.dirname, "..", name), "utf8");
const TEMPLATE = wholeTemplate();

const table = (...rows: string[][]) =>
  [COLUMNS, COLUMNS.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");
const zone = (...lines: string[]) =>
  `**Paste zone: Prompt A output (JSON)**\n\n${lines.join("\n>\n")}\n`;

describe("given the template every new workbook is built from", () => {
  const { steps, quests, zones, layout } = parseWorkbook(TEMPLATE);

  test("when it is read, then the headings, columns and states are the ones the scripts know", () => {
    expect(layout).toEqual([]);
    expect(steps).toHaveLength(11);
    expect(steps.map((step) => step.state)).toEqual([
      "Done",
      ...Array(8).fill("To do"),
      "Not ready",
      "To do",
    ]);
  });

  test("when it is read, then every box and paste zone is there and empty", () => {
    expect(quests).toEqual([
      { name: "Quest 1", filled: false, chapter: 2 },
      { name: "Example openers", filled: false, chapter: 2 },
      { name: "Quest 2", filled: false, chapter: 4 },
    ]);
    expect(zones).toEqual([{ prompt: "A", state: "empty", chapter: 3 }]);
  });

  test("when its boxes are followed, then each one ends on a Next link or the words to say", () => {
    const boxes = TEMPLATE.split(/^\*\*(?:Your answer|Paste zone)/m).slice(1);
    expect(boxes).toHaveLength(4);
    for (const box of boxes) expect(box.split(/^#|^---/m)[0]).toMatch(/^\*\*Next:\*\* /m);
  });

  test("when workbook.md lists what to keep, then it names every state", () => {
    for (const state of [...STATES, ...RELEASES])
      expect(page("workbook.md")).toContain(`**${state}**`);
  });

  test("when the read-aloud feedback is saved, then its table and its two kinds are the ones feedback.md fills", () => {
    const feedback = TEMPLATE.split("## 8. Feedback")[1];
    expect(feedback).toMatch(/\| Date +\| Your words +\| About +\| What Claude did +\|/);
    for (const kind of ["This article", "How Claude writes"]) {
      expect(page("feedback.md")).toContain(`**${kind}**`);
      expect(page("workbook.md")).toContain(`**${kind}**`);
    }
  });

  test("when another session opens it, then the command to continue and what is saved are in Claude's material, not on the dashboard", () => {
    const [dashboard, ...tabs] = TEMPLATE.split(/^---$/m);
    const status = tabs.at(-1);
    expect(dashboard).not.toMatch(/Continue from|Saved in|\| Done\?/);
    expect(dashboard.match(/\]\(#/g)).toHaveLength(1);
    expect(dashboard.trimEnd().split("\n").at(-1)).toContain("📦 Material for Claude");
    const command = "Use article-blueprint. Continue this workbook: <link>";
    expect(status).toContain(`**Continue from anywhere:** \`${command}\``);
    expect(status).toContain("**Saved in the articles repo:** nothing yet.");
    expect(page("workbook.md")).toContain(command);
  });

  test("when the linking text holds the article, then it adds no step, box or paste zone", () => {
    const sample = /^```markdown\n([\s\S]*?)^```$/m.exec(page("draft.md"))?.[1];
    expect(sample).toContain("[Quest 2]");
    const filled = parseWorkbook(
      TEMPLATE.replace("Nothing yet.\n", `${sample}\n| a | b |\n| --- | --- |\n| 1 | 2 |\n`),
    );
    expect(filled).toEqual(parseWorkbook(TEMPLATE));
  });

  test.each(SECTIONS)("when the heading %s is gone, then the layout says so", (title) => {
    const { layout: problems } = parseWorkbook(TEMPLATE.replace(`## ${title}`, "## Other"));
    expect(problems).toEqual([`no "## ${title}" heading`]);
  });
});

describe("given a workbook in chapters", () => {
  const plan = (...statuses: string[]) =>
    parseWorkbook(
      `| Chapter | Status |\n| --- | --- |\n${statuses.map((one) => `| x | ${one} |`).join("\n")}\n\n# Chapter 1: a\n\n# Chapter 2: b\n\n# Chapter 3: c\n`,
    );

  test.each([
    [["Open", "Opens after chapter 1", "Opens after chapter 2"], 1],
    [["Closed", "Closed", "Open"], 3],
    [["Closed", "Closed", "Closed"], 4],
  ])("when the statuses are %j, then chapter %i is the open one", (statuses, open) => {
    expect(plan(...statuses).chapters).toEqual({ open, of: 3, missing: [], material: false });
  });

  test("when two chapters are open, then the layout names the second", () => {
    const { chapters, layout } = plan("Open", "Open", "Opens after chapter 2");
    expect(chapters?.wrong).toEqual({ chapter: 2, status: "Opens after chapter 1" });
    expect(layout).toContain('chapter 2 is "Open", not "Opens after chapter 1"');
  });

  test("when a chapter has no tab, then the layout names it", () => {
    expect(plan("Open", "x", "x", "x").layout).toContain('no "# Chapter 4" tab');
  });

  test("when a section ends its chapter, then it does not hold the next one", () => {
    const text = "## 7. Linking text\n\nMine.\n\n# Chapter 6: publish\n\nOther.\n";
    expect(section(text, "Linking text")?.trim()).toBe("Mine.");
  });

  test("when every tab of the template is read, then it starts with the same bar, its own page in bold", () => {
    const bars = TEMPLATE.split("\n").filter((line) => line.includes("🏠 "));
    const pages = bars.map((bar) => /\*\*(.+?)\*\*/.exec(bar)?.[1]);
    expect(pages).toEqual(["🏠 Workbook", ...[1, 2, 3, 4, 5, 6].map((at) => `Chapter ${at}`)]);
    expect(new Set(bars.map((bar) => bar.replaceAll("*", "")))).toHaveProperty("size", 1);
    for (const tab of TEMPLATE.split(/^---$/m)) expect(withoutBar(tab).trim()).toMatch(/^# /);
  });

  test("when the template's chapters are read, then they hold no step, linking text, log or check", () => {
    const tabs = TEMPLATE.split(/^---$/m).map((tab) => tab.trim());
    expect(tabs.map(isMaterial)).toEqual([...Array(7).fill(false), true]);
    const chapters = tabs.slice(1, -1).join("\n");
    expect(chapters).not.toMatch(/\| Done\?|Still to verify|Linking text|## \d\. Feedback/);
    expect(tabs.at(-1)).toMatch(/^# 📦 .*\n\nYou have nothing to do here\.\n\n```toc\n+```\n/);
    const { steps } = parseWorkbook(TEMPLATE);
    expect(steps.map(({ chapter }) => chapter)).toEqual([1, 1, 2, 2, 3, 3, 4, 5, 5, 6, undefined]);
  });

  test("when the material follows a section, then the section ends there", () => {
    const text = "## 8. Feedback\n\nMine.\n\n# 📦 Material for Claude\n\nOther.\n";
    expect(section(text, "Feedback")?.trim()).toBe("Mine.");
  });
});

test.each([
  ["🏠 [Workbook](#a) · **📄 Draft**\n\n# Trains\n", "# Trains\n"],
  ["[🏠 Workbook](#a) · **📄 Draft**\n# Trains\n", "# Trains\n"],
  ["# Trains\n\n🏠 is home.\n", "# Trains\n\n🏠 is home.\n"],
])("given the tab %j, then only a bar on its first line is dropped", (tab, content) => {
  expect(withoutBar(tab)).toBe(content);
});

describe("given a game plan", () => {
  test("when its steps are in each of the three states, then each state is read by its name", () => {
    const { steps } = parseWorkbook(
      table(
        ["Done", "1. Pre-flight", "", "", ""],
        ["In review", "2. Writing", "", "", ""],
        ["To do", "3. Exam", "", "", ""],
      ),
    );
    expect(steps.map((step) => step.state)).toEqual(["Done", "In review", "To do"]);
  });

  test("when a state is none of the three, then the layout names the step", () => {
    const { layout } = parseWorkbook(table(["Maybe", "1. Pre-flight", "", "", ""]));
    expect(layout).toContain('"1. Pre-flight" is "Maybe", not To do, In review, Done');
  });
});

describe("given the save and publish step", () => {
  const plan = (state: string, doneWhen = "The post is live.") =>
    parseWorkbook(table([state, "9. Save and publish", "", "", doneWhen]));

  test.each([
    ["Not ready", "The post is live.", false],
    ["Ready", "The post is live.", false],
    ["Ready", "Live: [the post](https://example.com/post)", true],
    ["Not ready", "Live: [the post](https://example.com/post)", false],
    ["Done", "The post is live.", true],
    ["Ready", "Draft created: 2030-01-15", true],
  ])("when it is %s and its last cell is %j, then done is %s", (state, doneWhen, done) => {
    const { steps } = plan(state, doneWhen);
    expect(isDone(steps[0])).toBe(done);
    expect(score({ steps, quests: [] }).done).toBe(done ? 1 : 0);
  });

  test("when it holds a state of the other steps, then the layout names its own three", () => {
    expect(plan("Ready").layout.join()).not.toContain("9. Save and publish");
    expect(plan("To do").layout).toContain(
      '"9. Save and publish" is "To do", not Not ready, Ready, Done',
    );
  });

  test("when another step is Ready, then the layout refuses it", () => {
    const { layout } = parseWorkbook(table(["Ready", "8. Read aloud", "", "", ""]));
    expect(layout).toContain('"8. Read aloud" is "Ready", not To do, In review, Done');
  });
});

describe("given a quest whose box", () => {
  const quest = (answer: string) =>
    parseWorkbook(`### Quest 2: x\n\n**Your answer.** Pass bar: y\n\n${answer}\n`).quests[0];

  test("holds text, then it is filled", () => {
    expect(quest("> I waited.\n\n**Next:** [Quest 3](#q3)").filled).toBe(true);
  });

  test("lost its quote while being written in, then the text still counts", () => {
    expect(quest("I waited.\n\n**Next:** [Quest 3](#q3)").filled).toBe(true);
  });

  test("was emptied, then the Next link does not count as an answer", () => {
    expect(quest("**Next:** [Quest 3](#q3)").filled).toBe(false);
  });

  test("holds one opener of two, then it is not filled", () => {
    expect(quest("> Example 1: Trains.\n>\n> Example 2: write here.").filled).toBe(false);
  });
});

describe("given a paste zone that holds", () => {
  const read = (...lines: string[]) =>
    parseWorkbook(`${zone(...lines)}\n**Next:** [Quest 1](#q1)\n`).zones[0];

  test("JSON escaped and wrapped by the export, then it reads the JSON that was pasted", () => {
    expect(
      read(
        "> {",
        '> &#32;&#32;"lost\\_minutes": 12,',
        '> &#32;&#32;"notes": \\["one long note that',
        '> &#32;&#32;wraps \\*here\\*", "a \\\\"quoted\\\\" word &amp; more"\\]',
        "> }",
      ),
    ).toEqual({
      prompt: "A",
      state: "filled",
      json: {
        lost_minutes: 12,
        notes: ["one long note that wraps *here*", 'a "quoted" word & more'],
      },
    });
  });

  test("JSON in a code block, then it is read as it is", () => {
    expect(read('```json\n{ "path": "a\\\\b" }\n```').json).toEqual({ path: "a\\b" });
  });

  test("its placeholder or nothing, then it is empty and not an error", () => {
    expect(read("> Paste here.").state).toBe("empty");
    expect(read(">").state).toBe("empty");
  });

  test("JSON cut short, then it is invalid, with the reason", () => {
    const { state, error } = read('> { "runs": 3,');
    expect(state).toBe("invalid");
    expect(error).toBeTruthy();
  });
});

test("given two paste zones with the same letter, then the second is invalid rather than overwriting the first", () => {
  const { zones } = parseWorkbook(`${zone("> {}")}\n---\n\n${zone("> {}")}`);
  expect(zones.map((one) => one.state)).toEqual(["filled", "invalid"]);
});

describe("given the exam's marks around a box", () => {
  const graded = (text: string, grade: string, review: string) =>
    `### Quest 1: x (5 min)\n\n**Your answer.** Pass bar: y\n\n**Your grade: ${grade}/10 (pass is 8/10).** Too long.\n\n> ${text}\n\n**Corrected by Claude:** ${review}\n\n> Shorter.\n\n**Next:** [Quest 2](#q2)\n`;

  test("when exam.md's own sample is read, then the scripts know its labels", () => {
    const sample = /^```markdown\n([\s\S]*?)^```$/m.exec(page("exam.md"))?.[1];
    const { quests, layout } = parseWorkbook(`### Quest 1: x\n\n${sample}`);
    expect(quests).toEqual([
      { name: "Quest 1", filled: true, grade: 5, review: "To review", estimate: 9 },
    ]);
    expect(layout.join()).not.toContain("the review of");
    for (const state of REVIEWS) expect(page("exam.md")).toContain(`**${state}**`);
    expect(page("exam.md")).toContain(`The pass mark is ${PASS_MARK}/10.`);
  });

  test("when the box itself is empty, then neither the grade nor the correction fills it", () => {
    expect(parseWorkbook(graded("Write here.", "1", "To review")).quests[0].filled).toBe(false);
    expect(parseWorkbook(graded("", "1", "To review")).quests[0].filled).toBe(false);
  });

  test.each(REVIEWS)("when the review is %s, then it is read by its name", (review) => {
    expect(parseWorkbook(graded("I waited.", "6.5", review)).quests[0]).toEqual({
      name: "Quest 1",
      filled: true,
      grade: 6.5,
      review,
    });
  });

  test.each([
    ["Not OK · 8.5/10 if accepted", undefined],
    ["Not OK · 8.5/10 if accepted too formal", "too formal"],
    ["Not OK: too formal · 8.5/10 if accepted", "too formal"],
  ])(
    "when the line is %j, then the review, the estimate and the note are read apart",
    (line, note) => {
      const { quests, layout } = parseWorkbook(graded("Text.", "5", line));
      expect(quests[0]).toEqual({
        name: "Quest 1",
        filled: true,
        grade: 5,
        review: "Not OK",
        estimate: 8.5,
        note,
      });
      expect(layout.join()).not.toContain("the review of");
    },
  );

  test("when only the next quest is graded, then its grade is not read as this one's", () => {
    const first =
      "### Quest 1: x\n\n**Your answer.** Pass bar: y\n\n> Text.\n\n**Next:** [2](#q)\n\n";
    const { quests } = parseWorkbook(
      first + graded("Text.", "9", "OK").replace("Quest 1", "Quest 2"),
    );
    expect(quests.map((quest) => quest.grade)).toEqual([undefined, 9]);
  });
});

describe("given the scoreboard's numbers", () => {
  const steps = [
    { name: "1", state: "Done" },
    { name: "2", state: "In review" },
    { name: "3", state: "To do" },
  ];
  const quest = (grade?: number, review?: string, estimate?: number) => ({
    name: "Quest",
    filled: true,
    grade,
    review,
    estimate,
  });

  test("when corrections wait, then the grade counts only the accepted ones, and pending adds those To review", () => {
    const quests = [quest(4, "OK", 9), quest(6, "To review", 9), quest(5, "Not OK", 9)];
    expect(score({ steps, quests })).toEqual({
      grade: 6.7,
      pending: 7.7,
      passing: 1,
      boxes: 3,
      done: 1,
      steps: 3,
    });
  });

  test("when an OK has lost its estimate, then the old text's low grade no longer counts", () => {
    const quests = [quest(3, "OK"), quest(5, "OK"), quest(9, "OK"), quest(4, "OK", 9)];
    expect(score({ steps, quests })).toMatchObject({ grade: 8.5, passing: 4, boxes: 4 });
    expect(score({ steps, quests: [quest(3, "Not OK"), quest(3, "To review")] }).grade).toBe(3);
  });

  test("when no correction is To review, then nothing is pending", () => {
    const { grade, pending } = score({ steps, quests: [quest(4, "OK", 9), quest(8)] });
    expect(grade).toBe(8.5);
    expect(pending).toBeUndefined();
  });

  test("when nothing is graded, then there is no grade rather than a zero", () => {
    expect(score({ steps, quests: [quest()] }).grade).toBeUndefined();
  });
});

test("given an older workbook that numbers its sections otherwise, then no heading is missing", () => {
  const titles = SECTIONS.map((one) => one.replace(/^\d+\. /, ""));
  const [plan, ...rest] = titles;
  const older = [`Your one-hour ${plan.toLowerCase()}`, ...rest.reverse()];
  const { layout } = parseWorkbook(older.map((one, at) => `## ${at}. ${one}\n`).join("\n"));
  expect(layout).toEqual([`no table with the columns ${COLUMNS.join(" | ")}`]);
});

test("given quest timers longer than their step, then the layout says so", () => {
  const plan = table(["To do", "4. Writing quests", "6 min", "", ""]);
  const quests = "\n\n### Quest 1: x (5 min)\n\n### Quest 2: y (4 min)\n";
  expect(parseWorkbook(plan + quests).layout).toContain(
    "the quests take 9 min, but their step gives 6",
  );
  expect(parseWorkbook(plan.replace("6 min", "9 min") + quests).layout.join()).not.toContain(
    "take",
  );
});

describe("given Claude's material as a tab", () => {
  const body = "## 0. Game plan\n\n- [A link](#a) that is content.\n";
  const head = "# 📦 Material for Claude\n\nYou have nothing to do here.\n\n";

  test.each([
    ["a code block", "```toc\n```\n\n"],
    [
      "a list of links",
      "- [0. Game plan](#a)\n  - [The bench (late)](#b.1)\n* [7. Linking text](#c)\n\n",
    ],
    ["nothing", ""],
  ])("when its contents are exported as %s, then only its head is dropped", (_, toc) => {
    expect(withoutHead(head + toc + body)).toBe(body);
  });

  test("when a tab is not the material, then it is left as it is", () => {
    const text = "# Chapter 1: a\n\n- [Quest 1](#a)\n";
    expect(withoutHead(text)).toBe(text);
  });

  test("when a saved workbook has lost the head, then its material is still known", () => {
    const list = "| Chapter | Status |\n| --- | --- |\n| 1. All | Open |\n\n# Chapter 1: all\n\n";
    const quest = "### Quest 1: x\n\n**Your answer.** Pass bar: y\n\n> Write here.\n";
    const plan = `## 0. Game plan\n\n### Chapter 1\n\n${table(["Done", "1. Pre-flight", "", "", ""])}\n\n`;
    const { chapters, steps, quests } = parseWorkbook(list + plan + quest);
    expect(chapters).toEqual({ open: 1, of: 1, missing: [], material: true });
    expect(steps[0].chapter).toBe(1);
    expect(quests[0].chapter).toBeUndefined();
  });
});
