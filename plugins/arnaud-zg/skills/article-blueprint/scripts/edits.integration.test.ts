import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { codeOf } from "./authorship.mjs";
import { parseXml, textOf } from "./doc.mjs";
import { answerOf, DOC, viewOf } from "./fake-doc.mjs";
import { sample } from "./sample.mjs";

// The scripts that change the saved files and print what to send to the doc, as a person runs them.

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(os.tmpdir(), "article-edits-"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const file = (name: string) => path.join(folder, name);
const load = (name: string) => readFileSync(file(name), "utf8");
const save = (name: string, text: string) => {
  writeFileSync(file(name), text);
  return file(name);
};
const files = () => [load("workbook.md"), load("article.md")];

function run(script: string, args: string[] = [], input = "") {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(import.meta.dirname, script), folder, ...args],
    { encoding: "utf8", input },
  );
  return { status, stdout, stderr };
}

const PROSE = "The guard’s lamp was **very** bright\\_red that night.";
const CODE = "```sql\nSELECT name FROM trains; -- late\n```";
const LIST = "- one late train\n- one cold bench";
const QUOTE = "> Try it: [the lamp](https://example.com/lamp)";
const EXTRA = [PROSE, CODE, LIST, QUOTE].join("\n\n");
const PART = "| Part of the draft | Review | What is wrong |\n| --- | --- | --- |\n| The bench |";

/** An invented article with each kind of passage, and the table of its parts. */
function article(part = "OK", options: Parameters<typeof sample>[0] = {}) {
  const { workbook, article: draft } = sample({ extra: `\n${EXTRA}\n`, ...options });
  save("workbook.md", `${workbook}\n${PART} ${part} | |\n`);
  save("article.md", `${draft}\n${EXTRA}\n`);
}
const without = (text: string) =>
  text.replace(/\n\*\*Review:\*\*[^\n]*\n/g, "").replace(/\n+/g, "\n");

describe("approve.mjs", () => {
  test("given every part OK, then one run writes a code under each passage, code, list and quote included", () => {
    article();
    const before = load("workbook.md");
    const { status, stdout } = run("approve.mjs");
    expect(status).toBe(0);
    const after = load("workbook.md");
    expect(after).toContain(
      `${CODE}\n\n**Review:** OK · code ${codeOf("SELECT name FROM trains; -- late")}\n`,
    );
    for (const one of [PROSE, LIST, QUOTE])
      expect(after).toContain(`${one}\n\n**Review:** OK · code `);
    expect(without(after)).toBe(without(before));
    expect(stdout).toContain("Where: ");
    expect(run("approve.mjs").stdout).toContain("✓ 0 OK recorded");
    const { review, numbers } = JSON.parse(run("numbers.mjs").stdout);
    expect(review).toMatchObject({ stamp: [], changedAfterOk: [] });
    expect(numbers.fromYou.unreviewed).toBe(0);
  });

  test("given a text approved for them, then it counts as reviewed, never as theirs", () => {
    article();
    const before = JSON.parse(run("numbers.mjs").stdout).numbers.fromYou;
    run("approve.mjs");
    const after = JSON.parse(run("numbers.mjs").stdout).numbers.fromYou;
    expect(after.exact + after.reworded).toBe(before.exact + before.reworded);
    expect(after.reviewed).toBeGreaterThan(before.reviewed);
  });

  test.each([
    ["a part To review", () => article("To review"), [], "not OK yet"],
    ["a passage Not OK", () => article("OK", { review: "Not OK" }), [], "is Not OK"],
    [
      "no table and no words of theirs",
      () => {
        article();
        save("workbook.md", load("workbook.md").split(PART)[0]);
      },
      [],
      "--said",
    ],
  ])("given %s, then it writes nothing and says why", (_, prepare, args, why) => {
    prepare();
    const before = load("workbook.md");
    const { status, stderr } = run("approve.mjs", args);
    expect(status).toBe(1);
    expect(stderr).toContain(why);
    expect(load("workbook.md")).toBe(before);
  });

  test("given --stamp, then only an OK that is there gets its code", () => {
    article("To review");
    expect(run("approve.mjs", ["--stamp"]).stdout).toContain("✓ 1 OK recorded");
    expect(load("workbook.md").match(/OK · code [\da-f]{8}/g)).toHaveLength(1);
  });

  test("given a new export without the codes, then a passage keeps its own only if its text is the same", () => {
    article();
    const fresh = load("workbook.md");
    run("approve.mjs");
    const codes = load("workbook.md").match(/OK · code /g)?.length ?? 0;
    const result = save("export.md", fresh.replace("one cold bench", "one warm bench"));
    const snapshot = path.join(import.meta.dirname, "snapshot.mjs");
    expect(spawnSync(process.execPath, [snapshot, result, folder]).status).toBe(0);
    // The changed list, and the passage that the doc itself says To review.
    expect(load("workbook.md").match(/OK · code /g)).toHaveLength(codes - 2);
    expect(load("workbook.md")).toContain("one warm bench\n\n>");
  });
});

describe("fix.mjs", () => {
  const fix = (pairs: { old: string; new: string }[], ...args: string[]) =>
    run("fix.mjs", ["-", ...args], JSON.stringify(pairs));

  test("given words as the doc shows them, then both files change, escapes kept, and one batch holds both tabs", () => {
    article();
    const reads = ["--reads", save("doc.json", JSON.stringify(answerOf(load("workbook.md"))))];
    const { status, stdout } = fix(
      [
        { old: "bright_red that night", new: "bright_red that morning" },
        { old: "FROM trains;", new: "FROM buses;" },
      ],
      ...reads,
    );
    expect(status).toBe(0);
    for (const text of files()) {
      expect(text).toContain("bright\\_red that morning.");
      expect(text).toContain("SELECT name FROM buses; -- late");
    }
    const { container, batch } = JSON.parse(stdout);
    expect(container).toEqual({ kind: "project", id: DOC });
    expect(batch).toHaveLength(2);
    expect(batch[0].payload).toEqual(batch[1].payload);
    expect(batch[0].payload.ops[0]).toEqual({
      op: "replace",
      target: { kind: "find", text: "bright_red that night" },
      with: { as: "text", from: { kind: "inline", content: "bright_red that morning" } },
    });
  });

  test("given words with bold, then the doc is searched by what it shows, and gets markdown", () => {
    article();
    const { stdout } = fix([{ old: "was **very** bright", new: "was **too** bright" }]);
    const [{ ref, payload }] = JSON.parse(stdout).batch;
    expect(ref.id).toContain("body id");
    expect(payload.ops[0].target.text).toBe("was very bright");
    expect(payload.ops[0].with).toMatchObject({ as: "markdown" });
  });

  test.each([
    ["--asked", ["--asked"], /one warm bench\n\n\*\*Review:\*\* OK · code [\da-f]{8}\n/, false],
    ["no --asked", [], /one warm bench\n\n\*\*Review:\*\* To review\n/, true],
  ])("given an approved passage and %s, then its review follows", (_, args, wanted, warned) => {
    article();
    run("approve.mjs");
    const { stderr } = fix([{ old: "one cold bench", new: "one warm bench" }], ...args);
    expect(load("workbook.md")).toMatch(wanted);
    expect(stderr.includes("To review again")).toBe(warned);
    expect(JSON.parse(run("numbers.mjs").stdout).review.changedAfterOk).toEqual([]);
  });

  test.each([
    ["is not there", { old: "a green lamp", new: "a lamp" }, "0 times in workbook.md"],
    ["is there twice", { old: "late", new: "slow" }, "times in workbook.md"],
    ["has another apostrophe", { old: "guard's lamp", new: "lamp" }, "curly"],
    ["has two lines", { old: "one\ntwo", new: "one" }, "several lines"],
    ["is a whole block", { old: PROSE, new: "" }, "whole block"],
  ])("given a pair that %s, then nothing changes, the good pair included", (_, bad, why) => {
    article();
    const before = files();
    const { status, stdout, stderr } = fix([{ old: "Try it:", new: "Test it:" }, bad]);
    expect(status).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain(why);
    expect(files()).toEqual(before);
  });
});

describe("scoreboard.mjs", () => {
  /** What the widget does with the edits: each quote must be there once. */
  const apply = (code: string, stdout: string) => {
    const [draft, publish, ...more] = stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    expect(publish).toEqual({ kind: "publish" });
    expect(more).toEqual([]);
    return (draft.edits as { quote: { exact: string }; replacement: string }[]).reduce(
      (now, { quote, replacement }) => {
        expect(now.split(quote.exact)).toHaveLength(2);
        return now.replace(quote.exact, () => replacement);
      },
      code,
    );
  };

  test("given new numbers, then it prints only the edits, which give the same code as the full one", () => {
    article("OK", { correction: "To review · 8.6/10 if accepted" });
    const first = run("scoreboard.mjs").stdout;
    expect(first).toMatch(/^export default/);
    article("OK", { steps: ["Done", "Done", "Done"] });
    const { stdout } = run("scoreboard.mjs");
    expect(stdout.length).toBeLessThan(first.length / 2);
    const updated = apply(first, stdout);
    expect(updated).toBe(run("scoreboard.mjs", ["--full"]).stdout);
    expect(updated).not.toContain("Pending");
  });

  test("given the same numbers, then there is nothing to send", () => {
    article();
    run("scoreboard.mjs");
    expect(run("scoreboard.mjs")).toMatchObject({ status: 0, stdout: "" });
  });
});

describe("chapter.mjs", () => {
  const TEMPLATE = readFileSync(path.join(import.meta.dirname, "..", "template.md"), "utf8")
    .replace(/\*\*Length:\*\*.*/, "**Length:** 60-120 words")
    .replace("agreed:** No", "agreed:** Yes, 2030-01-15");
  const SAVED = TEMPLATE.replace(/To do( +\| 2\.)/, "Done $1");
  const close = (text: string, ...tabs: ("dashboard" | "material")[]) => {
    save("workbook.md", text);
    const reads = tabs.map((tab) => save(`${tab}.json`, JSON.stringify(viewOf(text, tab))));
    reads.push(save("doc.json", JSON.stringify(answerOf(text))));
    return run(
      "chapter.mjs",
      reads.flatMap((one) => ["--reads", one]),
    );
  };

  test("given a chapter with nothing left, then one batch closes it and opens the next, as does the file", () => {
    const { status, stdout, stderr } = close(SAVED, "dashboard", "material");
    expect(status).toBe(0);
    const [board, tabs] = JSON.parse(stdout).batch;
    expect(
      board.payload.ops.map((op: { with: { from: { content: string } } }) => op.with.from.content),
    ).toEqual(["Closed", "Open", "**Do this next:** <?claude block next?>"]);
    expect(board.payload.ops[0].target.within).toMatchObject({ kind: "cell", row: 1, col: 1 });
    expect(board.payload.ops[2]).toMatchObject({ ifRev: 7, ifHash: expect.stringMatching(/^h\d/) });
    expect(tabs.payload.patch[0].value).toBe("✅ Chapter 1: your ideas");
    expect(load("workbook.md")).toMatch(/1\. Your ideas +\| Closed \|\n\| 2\. .*\| Open \|/);
    expect(stderr).toContain("Chapter 2 of 6");
  });

  test.each([
    ["a step left", TEMPLATE, ["dashboard", "material"], 1, "cannot close yet"],
    ["no view of the material", SAVED, ["dashboard"], 2, "no whole view of Claude's material"],
  ] as const)("given %s, then it says so and changes nothing", (_, text, tabs, code, why) => {
    const { status, stdout, stderr } = close(text, ...tabs);
    expect(status).toBe(code);
    expect(stdout).toBe("");
    expect(stderr).toContain(why);
    expect(load("workbook.md")).toBe(text);
  });
});

test("given the connector's xml, then short ids get their session, and code keeps its marks", () => {
  const xml =
    "<doc><paragraph id='ab.1'><text id='.2'>A &amp; B</text></paragraph><codeBlock id='.3'><![CDATA[a < b]]></codeBlock></doc>";
  const [doc] = parseXml(xml).children;
  if (typeof doc === "string") throw new Error("no element");
  expect(doc.children.map((one) => typeof one !== "string" && one.id)).toEqual(["ab.1", "ab.3"]);
  expect(textOf(doc)).toBe("A & Ba < b");
});
