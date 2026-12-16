import { describe, expect, test } from "vitest";

import { countWords, lengthArgument, minutes, parseLength, verdict } from "./length.mjs";

describe("given the blueprint's Length line", () => {
  test.each([
    ["3,000-4,000 words", { ok: 1500, great: 3000, most: 4000 }],
    ["3000 to 4000 words, about 15 minutes", { ok: 1500, great: 3000, most: 4000 }],
    ["13-17 min, 3,000–4,000 words", { ok: 1500, great: 3000, most: 4000 }],
    ["3,000-4,000 words (OK from 2,000)", { ok: 2000, great: 3000, most: 4000 }],
    ["800 words", { ok: 400, great: 800 }],
    ["1200-1500", { ok: 600, great: 1200, most: 1500 }],
  ])("when it says %j, then OK is half of the low end unless it gives its own", (line, length) => {
    expect(parseLength(line)).toEqual(length);
  });

  test.each(["<low>-<high> words", "short", "4,000-3,000 words", "100 words (OK from 200)"])(
    "when it says %j, then there is no length rather than a wrong one",
    (line) => expect(parseLength(line)).toBeUndefined(),
  );

  test("when it is passed to the scoreboard, then no level is lost", () => {
    expect(lengthArgument({ ok: 1500, great: 3000, most: 4000 })).toBe(
      "--length 3000-4000 --ok 1500",
    );
    expect(lengthArgument({ ok: 400, great: 800 })).toBe("--length 800 --ok 400");
  });
});

describe("given an article", () => {
  test.each([
    ["headings and text", "# Why trains wait\n\nI waited, again.\n", 6],
    ["a table, without its rule", "| Day | Wait |\n| --- | :-: |\n|one|2 min|\n", 5],
    ["a code block", "Run it.\n\n```sh\nnpm run wait\n```\n\nDone.\n", 3],
    ["a longer fence around a shorter one", "One.\n\n````md\n```\nno\n```\n````\n\nTwo.\n", 2],
    [
      "a picture, its alt text and address",
      "![A late \\[red\\] train](a_(1).png)\n\nCaption here.\n",
      2,
    ],
    ["a placeholder", "\\[Image to add: the loop, from a repo\\]\n\nText.\n", 1],
    ["a link's address", "See [the docs](https://example.com/a-b) or https://example.com.\n", 4],
    ["lists and quotes, without their marks", "1. One\n2. Two\n\n- Three\n\n> Four\n", 4],
    ["tags and escapes", '<img alt="a b > c" src="x.png"> a \\< b&nbsp;c <br>\n', 3],
    ["other alphabets", "L’été déjà — 東京\n", 3],
    ["nothing", "", 0],
  ])("when it holds %s, then only the words a reader reads count", (_, text, words) => {
    expect(countWords(text)).toBe(words);
  });
});

describe("given a draft for 3,000 to 4,000 words", () => {
  const length = { ok: 1500, great: 3000, most: 4000 };
  test.each([
    [0, "No draft yet", "No draft yet"],
    [1200, "Not enough. 300 more words for OK", "Not enough. About 1 more min for OK"],
    [1499, "Not enough. 1 more word for OK", "Not enough. Under a minute more for OK"],
    [1500, "Good enough. 1,500 more words for great", "Good enough. About 7 more min for great"],
    [2140, "Good enough. 860 more words for great", "Good enough. About 4 more min for great"],
    [3000, "Great", "Great"],
    [4000, "Great", "Great"],
    [4001, "Too long by 1 word", "Too long by less than a minute"],
    [4500, "Too long by 500 words", "Too long by about 2 min"],
  ])("when it has %i words, then the verdict is %j and %j", (words, text, time) => {
    expect(verdict(words, length)).toEqual({ words: text, minutes: time });
  });

  test("when the plan has no high end, then it is never too long", () => {
    expect(verdict(90_000, { ok: 400, great: 800 }).words).toBe("Great");
  });

  test("when the words are read at 238 a minute, then the levels are 6, 13 and 17 minutes", () => {
    expect([0, 20, 1500, 2140, 3000, 4000].map(minutes)).toEqual([0, 1, 6, 9, 13, 17]);
  });
});
