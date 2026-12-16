import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { parseWorkbook, withoutBar } from "./workbook.mjs";

// The script as a person runs it, on exports written to a temporary folder. The docs are invented.

const SNAPSHOT = path.join(import.meta.dirname, "snapshot.mjs");
const TEMPLATE = withoutBar(
  readFileSync(path.join(import.meta.dirname, "..", "template.md"), "utf8"),
);
const planned = (text: string) =>
  text.replace(/\*\*Length:\*\*.*/, "**Length:** 3,000\\-4,000 words");
const FILLED = planned(TEMPLATE).replace(
  "> Paste here.",
  '> {\n>\n> &#32;&#32;"cold\\_starts": 4\n>\n> }',
);

let home: string;
let article: string;
beforeEach(() => {
  home = mkdtempSync(path.join(os.tmpdir(), "article-snapshot-"));
  article = path.join(home, "articles", "2030-01-trains");
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

function snapshot(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SNAPSHOT, ...args], {
    encoding: "utf8",
  });
  return { status, stdout, stderr };
}

function file(name: string, text: string) {
  const full = path.join(home, name);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, text);
  return full;
}

/** What the connector answers to a markdown export. */
const result = (text: string, doc = "DocOne", bytes = Buffer.byteLength(text)) =>
  JSON.stringify({
    verdict: "allow",
    data: { format: "markdown", bytes, bytes_b64: Buffer.from(text).toString("base64") },
    frame: { slug: doc, url: `https://claude.ai/artifact/${doc}` },
  });

/** The same, named after its tab the way the connector names it. */
const tabResult = (text: string, tab: string) =>
  result(text).replace(
    '"format":"markdown"',
    `"name":"Trains: \\"why\\" – ${tab}.md","mime":"text/markdown","format":"markdown"`,
  );

const transcript = (...results: string[]) =>
  results
    .map((text) =>
      JSON.stringify({ message: { content: [{ type: "tool_result", content: text }] } }),
    )
    .join("\n");

const saved = (name: string) => readFileSync(path.join(article, name), "utf8");

test("given the connector's result in a file, then it saves the exact markdown and the pasted JSON, and names the next step", () => {
  const { status, stdout } = snapshot(file("result.json", result(FILLED)), article);
  expect(status).toBe(0);
  expect(saved("workbook.md")).toBe(FILLED);
  expect(JSON.parse(saved("data/prompt-a.json"))).toEqual({ cold_starts: 4 });
  expect(stdout).toContain("Paste zones to fill: none");
  expect(stdout).toContain('Next step: Claude: Do "2. First snapshot"');
});

test("given a folder of transcripts with exports of two docs, then it saves the last export of the doc asked for", () => {
  file("log/a.jsonl", transcript(result("old"), result(TEMPLATE), result("other", "DocTwo")));
  const link = "https://claude.ai/artifact/DocOne#tab";
  expect(snapshot(path.join(home, "log"), article, "--doc", link).status).toBe(0);
  expect(saved("workbook.md")).toBe(TEMPLATE);
  expect(existsSync(path.join(article, "data"))).toBe(false);
});

test("given a transcript and no doc, then it asks for the link rather than guess", () => {
  const { status, stderr } = snapshot(file("a.jsonl", transcript(result(TEMPLATE))), article);
  expect(status).toBe(2);
  expect(stderr).toContain("--doc");
});

test("given a paste zone that is not JSON, then it names the prompt and writes nothing", () => {
  const broken = TEMPLATE.replace("> Paste here.", '> { "cold_starts": ');
  const { status, stderr } = snapshot(file("doc.md", broken), article);
  expect(status).toBe(1);
  expect(stderr).toContain("Prompt A");
  expect(existsSync(article)).toBe(false);
});

test("given an export cut short, then it stops and writes nothing", () => {
  const cut = file("result.json", result(TEMPLATE, "DocOne", 999_999));
  const { status, stderr } = snapshot(cut, article);
  expect(status).toBe(2);
  expect(stderr).toContain("cut short");
  expect(existsSync(article)).toBe(false);
});

test("given a workbook in review and no article folder, then it resumes at the first empty box and writes nothing", () => {
  const review = planned(TEMPLATE)
    .replace("agreed:** No", "agreed:** Yes, 2030-01-15")
    .replace(/To do( *\| 2\.)/, "Done$1")
    .replace(/To do( *\| 3\.)/, "In review$1")
    .replace(/Open( *\|\n)/, "Closed$1")
    .replace(/Opens after chapter 1/, "Open");
  const { status, stdout } = snapshot(file("doc.md", review));
  expect(status).toBe(0);
  expect(stdout).toContain(
    'Next step: you: Write your answer, then the 1 after it by the Next links · where: the box of "Quest 1"',
  );
  expect(readdirSync(home)).toEqual(["doc.md"]);
});

test("given --as article, then it saves article.md and reads no paste zone", () => {
  const { status } = snapshot(file("doc.md", "# Trains\n"), article, "--as", "article");
  expect(status).toBe(0);
  expect(readdirSync(article)).toEqual(["article.md"]);
});

test("given a doc with a workbook tab and a Draft tab, then each one is saved from its own tab, whichever was exported last", () => {
  const draft = "# Trains\n\nI waited.\n";
  const workbook = tabResult(TEMPLATE, "Workbook");
  const orders = [
    [workbook, tabResult(draft, "Draft")],
    [tabResult(draft, "Draft"), workbook],
  ];
  for (const [at, results] of orders.entries()) {
    const log = file(`log-${at}.jsonl`, transcript(...results));
    expect(snapshot(log, article, "--doc", "DocOne").status).toBe(0);
    expect(snapshot(log, article, "--doc", "DocOne", "--as", "article").status).toBe(0);
    expect(saved("workbook.md")).toBe(TEMPLATE);
    expect(saved("article.md")).toBe(draft);
    rmSync(article, { recursive: true });
  }
});

test.each([
  ["workbook", "Draft", "# Trains\n"],
  ["article", "Workbook", TEMPLATE],
])(
  "given --as %s and only the %s tab exported, then it stops and writes nothing",
  (as, tab, text) => {
    const only = file("result.json", tabResult(text, tab));
    const { status, stderr } = snapshot(only, article, "--as", as);
    expect(status).toBe(2);
    expect(stderr).toContain("export that tab first");
    expect(existsSync(article)).toBe(false);
  },
);

describe("given a workbook with one tab per chapter", () => {
  const tabs = planned(TEMPLATE)
    .split(/^---$/m)
    .map((tab) => `${tab.trim()}\n`);
  const names = tabs.map((_, at) =>
    at === 7 ? "📦 Material for Claude" : at ? `Chapter ${at}` : "Workbook",
  );
  const exports = tabs.map((tab, at) => tabResult(tab, names[at]));
  const stale = tabResult(tabs[2].replace("Write here.", "An old answer."), names[2]);

  test("when every tab was exported, then the last of each is joined in order, without its bar", () => {
    const draft = tabResult("🏠 Workbook · **📄 Draft**\n\n# Trains\n\nI waited.\n", "Draft");
    const log = file("log.jsonl", transcript(stale, ...[...exports].reverse(), draft));
    expect(snapshot(log, article, "--doc", "DocOne").status).toBe(0);
    const text = saved("workbook.md");
    expect(text).not.toContain("🏠");
    expect(text).not.toContain("An old answer.");
    expect(text).not.toMatch(/# 📦|nothing to do here|```toc/);
    expect(text.match(/^# .*/gm)).toHaveLength(tabs.length - 1);
    const { layout, chapters } = parseWorkbook(text);
    expect(layout).toEqual([]);
    expect(chapters).toEqual({ open: 1, of: 6, missing: [], material: true });
    expect(snapshot(log, article, "--doc", "DocOne", "--as", "article").stdout).toContain(
      "Words: 3\n",
    );
    expect(saved("article.md")).toBe("# Trains\n\nI waited.\n");
  });

  test("when the tabs are in several files, then --with adds them", () => {
    const [first, ...rest] = tabs.map((tab, at) => file(`${at}.md`, tab));
    const { status } = snapshot(first, article, ...rest.flatMap((one) => ["--with", one]));
    expect(status).toBe(0);
    expect(parseWorkbook(saved("workbook.md")).layout).toEqual([]);
  });

  test("when an older tab was kept as the material, under its own title, then it is joined last", () => {
    const kept = tabs[7].replace(/^# .*\n/, "").concat("\n# Trains: the old workbook\n");
    const log = file("log.jsonl", transcript(tabResult(kept, "📦"), ...exports.slice(0, 7)));
    expect(snapshot(log, article, "--doc", "DocOne").status).toBe(0);
    expect(saved("workbook.md").trimEnd()).toMatch(/# Trains: the old workbook$/);
    const { chapters, steps } = parseWorkbook(saved("workbook.md"));
    expect(chapters?.material).toBe(true);
    expect(steps).toHaveLength(11);
  });

  test("when Claude's material was not exported, then it asks for it", () => {
    const log = file("log.jsonl", transcript(...exports.slice(0, 7)));
    const { status, stderr } = snapshot(log, article, "--doc", "DocOne");
    expect(status).toBe(2);
    expect(stderr).toContain("no export of the Material for Claude");
    expect(existsSync(article)).toBe(false);
  });

  test("when the saved workbook is saved again, then it stays the same", () => {
    const files = tabs.map((tab, at) => file(`${at}.md`, tab));
    const rest = files.slice(1).flatMap((one) => ["--with", one]);
    expect(snapshot(files[0], article, ...rest).status).toBe(0);
    const once = saved("workbook.md");
    expect(snapshot(file("again.md", once), article).status).toBe(0);
    expect(saved("workbook.md")).toBe(once);
  });

  test("when a chapter was not exported, then it names it and writes nothing", () => {
    const log = file("log.jsonl", transcript(...exports.filter((_, at) => at !== 3)));
    const { status, stderr } = snapshot(log, article, "--doc", "DocOne");
    expect(status).toBe(2);
    expect(stderr).toContain("no export of chapter 3");
    expect(existsSync(article)).toBe(false);
  });
});

test("given an older workbook in one tab with a chapter among its sections, then it is saved as it is", () => {
  const older = "# Trains\n\n## 0. Your plan\n\n## 9. Chapter 4: your method\n";
  expect(snapshot(file("doc.md", older), article).status).toBe(0);
  expect(saved("workbook.md")).toBe(older);
});

test("given --as article and the workbook's markdown, then it asks for the Draft tab", () => {
  const { status, stderr } = snapshot(file("doc.md", TEMPLATE), article, "--as", "article");
  expect(status).toBe(2);
  expect(stderr).toContain("export the Draft tab");
  expect(existsSync(article)).toBe(false);
});

test("given a reviewed workbook, then it lists the Not OK boxes with their note, and the ones not reviewed", () => {
  const graded = (review: string) =>
    `**Your grade: 6/10 (pass is 8/10).** Too long.\n\n> I waited.\n\n**Corrected by Claude:** ${review}\n\n> Wait.`;
  const reviewed = TEMPLATE.replace(
    "> Write here.",
    graded("Not OK · 9/10 if accepted too formal"),
  ).replace(/> Example 1: write here\.[^]*?write here\./, graded("To review · 9/10 if accepted"));
  const { stdout } = snapshot(file("doc.md", reviewed));
  expect(stdout).toContain("Boxes to fill: none");
  expect(stdout).toContain("Not OK: Quest 1 (too formal)");
  expect(stdout).toContain("Not reviewed yet: Example openers");
});

test("given a passed exam whose OKs kept no estimate, then the boxes are named", () => {
  const passed = (own: number) =>
    `**Your grade: ${own}/10 (pass is 8/10).** Too long.\n\n> I waited.\n\n**Corrected by Claude:** OK Round 2, shorter.\n\n> Wait.`;
  const text = TEMPLATE.replace("> Write here.", passed(3)).replace(
    /> Example 1: write here\.[^]*?write here\./,
    passed(5),
  );
  const { stdout } = snapshot(file("doc.md", text));
  expect(stdout).toContain("no estimate beside the OK of Quest 1, Example openers");
});

test("given the workbook, then the draft, then each one ends on the level and the first thing missing to publish", () => {
  const before = snapshot(file("doc.md", planned(TEMPLATE)), article).stdout;
  expect(before).toContain("Level: 🥚 Draft ▱▱▱▱ 0/4 · next: Quest grade");
  const draft = file("draft.md", "# Trains\n\nI waited.\n");
  const { stdout } = snapshot(draft, article, "--as", "article");
  expect(stdout).toContain("Words: 3\n");
  expect(stdout).toContain("Ready to publish: no, rules left: ");
  const numbers = path.join(import.meta.dirname, "numbers.mjs");
  const read = spawnSync(process.execPath, [numbers, article], { encoding: "utf8" });
  expect(stdout).toContain(`: ${JSON.parse(read.stdout).next.action} · `);
  expect(stdout).toContain('! in the draft, but not in the workbook: "I waited."');
});

test("given a line the numbers need that cannot be read, then it still saves, and names the line", () => {
  const { status, stdout } = snapshot(file("doc.md", TEMPLATE), article);
  expect(status).toBe(0);
  expect(saved("workbook.md")).toBe(TEMPLATE);
  expect(stdout).toContain("! numbers: no length on the blueprint's line");
  expect(stdout).toContain("Next step: Claude: Fix this");
});
