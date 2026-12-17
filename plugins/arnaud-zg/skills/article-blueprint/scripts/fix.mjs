#!/usr/bin/env node
// Changes a few words of the article everywhere at once: in workbook.md, in article.md, and, with the
// payload it prints, in the two tabs of the doc.
//
// Usage: node fix.mjs <article folder> <pairs.json | -> [--asked] [--reads <path>]... [--doc <link>]
//
// The pairs are `[{ "old": "…", "new": "…" }]`, from a file or from stdin, each within one line. All or
// nothing: each old text must be there exactly once in each file, or nothing is written. Quote it as
// the file or the doc shows it.
// --asked: the new words are the ones the person asked for, so an OK on that passage stays, with a new
// code. Without it, the passage goes back to To review.
// --reads: where the connector's read of the doc landed, to put the real ids in the payload: a file, or
// the folder of transcripts with --doc. Without it, each `ref` names its tab.
// Exit 0 with the whole argument of the connector's `batch` on stdout, 1 when a pair is refused, 2 when
// a file or a read is missing. Node only, no dependencies.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { articleNumbers } from "./article.mjs";
import { codeOf, excerpt, okWith, passagesOf, withReviews } from "./authorship.mjs";
import { batchOf, content, edit, NotRead, readDoc } from "./doc.mjs";
import { parseWorkbook, unescape } from "./workbook.mjs";

class Refused extends Error {}

/** @typedef {{ old: string, new: string }} Pair */

const ESCAPED = /\\[!-/:-@[-`{-~]|&#\d+;|&#x[\da-f]+;|&(?:amp|lt|gt|quot|apos|nbsp);/gi;

/** A file as the doc shows it, with where each character starts in the file. @param {string} text */
function shown(text) {
  let plain = "";
  /** @type {number[]} */
  const at = [];
  /** @param {string} part @param {number} start */
  const copy = (part, start) => {
    for (let one = 0; one < part.length; one++) at.push(start + one);
    plain += part;
  };
  let start = 0;
  let fence = "";
  for (const line of text.split(/(?<=\n)/)) {
    const mark = /^[\s>]*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence || mark) {
      if (!fence) fence = mark ?? "";
      else if (mark?.startsWith(fence)) fence = "";
      copy(line, start);
    } else {
      let last = 0;
      for (const found of line.matchAll(ESCAPED)) {
        copy(line.slice(last, found.index), start + last);
        const mark = unescape(found[0]);
        for (let one = 0; one < mark.length; one++) at.push(start + found.index);
        plain += mark;
        last = found.index + found[0].length;
      }
      copy(line.slice(last), start + last);
    }
    start += line.length;
  }
  at.push(text.length);
  return { plain, at };
}

/** @param {string} text @param {string} part */
const count = (text, part) => text.split(part).length - 1;

/**
 * The text with one pair changed, and where. Only what differs is written, so the rest keeps its
 * escapes.
 * @param {string} text @param {Pair} pair @param {string} name
 */
function change(text, { old, new: wanted }, name) {
  const raw = count(text, old) > 0;
  const { plain, at } = raw ? { plain: text, at: undefined } : shown(text);
  const times = count(plain, old);
  if (times !== 1) {
    /** @param {string} one */
    const quotes = (one) => one.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
    const hint =
      times > 1
        ? "quote more words around it"
        : count(quotes(plain), quotes(old))
          ? "its quotes or apostrophes are curly there, or the other way round"
          : "quote it as the file shows it";
    throw new Refused(`"${excerpt(old)}" is ${times} times in ${name}, not once → ${hint}`);
  }
  const found = plain.indexOf(old);
  let head = 0;
  while (head < old.length && old[head] === wanted[head]) head++;
  let tail = 0;
  while (
    tail < Math.min(old.length, wanted.length) - head &&
    old[old.length - 1 - tail] === wanted[wanted.length - 1 - tail]
  ) {
    tail++;
  }
  /** @param {number} one */
  const place = (one) => (at ? at[one] : one);
  const [from, to] = [place(found + head), place(found + old.length - tail)];
  const changed = text.slice(0, from) + wanted.slice(head, wanted.length - tail) + text.slice(to);
  const start = changed.lastIndexOf("\n", from - 1) + 1;
  if (!changed.slice(start).split("\n", 1)[0].trim()) {
    throw new Refused(`"${excerpt(old)}" is a whole block → delete it in the doc, then save again`);
  }
  const before = text.slice(0, place(found));
  return { text: changed, before, code: inCode(before) };
}

/** Whether a text ends inside a code block. @param {string} before */
const inCode = (before) => (before.match(/^[\s>]*(?:`{3,}|~{3,})/gm)?.length ?? 0) % 2 === 1;

const MARKS = /(?<!\\)(?:\*\*|`|\*(?=\S)|(?<=\S)\*|!?\[[^\]]*\]\([^)]*\))/;
const KIND = /^(?:#{1,6} |[-*+] |\d+[.)] |> ?)+/;

/** One pair as the doc's own edit: it finds the words a reader sees. @param {Pair} pair @param {boolean} code */
function operation({ old, new: wanted }, code) {
  const kind = KIND.exec(old)?.[0] ?? "";
  if (!code && kind !== (KIND.exec(wanted)?.[0] ?? "")) {
    throw new Refused(`"${excerpt(old)}" becomes another kind of block → change it in the doc`);
  }
  /** @param {string} text */
  const words = (text) =>
    code
      ? text
      : unescape(
          text
            .slice(kind.length)
            .replace(/(?<!\\)\[([^\]]*)\]\([^)]*\)/g, "$1")
            .replace(/(?<!\\)(?:\*\*|`|\*(?=\S)|(?<=\S)\*)/g, ""),
        );
  const target = { kind: "find", text: words(old) };
  if (!words(wanted)) return { op: "delete", target };
  // A find keeps the bold and the links as they are, so a pair that holds some is sent as markdown.
  const marked = !code && (MARKS.test(old) || MARKS.test(wanted));
  return {
    op: "replace",
    target,
    with: marked ? content(wanted.slice(kind.length), "markdown") : content(words(wanted), "text"),
  };
}

/** The tab that holds a place of workbook.md, as a name starts. @param {string} before @param {boolean} chapters */
function tabOf(before, chapters) {
  const heads = before.match(/^(?:#{1,2} (?:\d+\. )?Chapter \d+\b|## \d+\. .*)/gm) ?? [];
  const last = heads.reverse().find((head) => /Chapter \d|game plan/i.test(head)) ?? "";
  const chapter = /Chapter \d+/.exec(last)?.[0];
  if (chapter) return chapter;
  return last || !chapters ? "Material for Claude" : "Workbook";
}

/** @param {string} source @returns {Pair[]} */
function pairsFrom(source) {
  const pairs = JSON.parse(readFileSync(source === "-" ? 0 : source, "utf8"));
  if (!Array.isArray(pairs) || !pairs.length) throw new Refused("no pair of old and new text");
  for (const { old, new: wanted } of pairs) {
    if (typeof old !== "string" || typeof wanted !== "string" || !old.trim() || old === wanted) {
      throw new Refused('each pair is { "old": "…", "new": "…" }, and they differ');
    }
    if (/[\r\n]/.test(old + wanted)) {
      throw new Refused(`"${excerpt(old)}" has several lines → one pair for each line`);
    }
  }
  return pairs;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      asked: { type: "boolean" },
      doc: { type: "string" },
      reads: { type: "string", multiple: true, default: [] },
    },
  });
  const [folder, source] = positionals;
  if (!folder || !source) {
    throw new NotRead(
      "usage: fix.mjs <article folder> <pairs.json | -> [--asked] [--reads <path>]",
    );
  }
  const paths = ["workbook.md", "article.md"].map((name) => join(folder, name));
  const lost = paths.find((path) => !existsSync(path));
  if (lost) throw new NotRead(`${lost} does not exist → save that tab first`);
  const [was, article] = paths.map((path) => readFileSync(path, "utf8"));
  const pairs = pairsFrom(source);
  const chapters = parseWorkbook(was).chapters !== undefined;

  /** @type {Map<string, Record<string, unknown>[]>} */
  const ops = new Map();
  /** @param {string} tab @param {Record<string, unknown>} op */
  const add = (tab, op) => ops.set(tab, [...(ops.get(tab) ?? []), op]);
  let [workbook, draft] = [was, article];
  for (const pair of pairs) {
    const one = change(workbook, pair, "workbook.md");
    const two = change(draft, pair, "article.md");
    add(tabOf(one.before, chapters), operation(pair, one.code));
    add("Draft", operation(pair, two.code));
    [workbook, draft] = [one.text, two.text];
  }

  const before = passagesOf(was);
  /** @type {string[]} */
  const reset = [];
  const reviewed = withReviews(workbook, ({ text, review }, at) => {
    const old = before[at];
    if (review !== "OK" || !old || old.text === text) return undefined;
    if (values.asked) return okWith(codeOf(text));
    reset.push(excerpt(text));
    return "To review";
  });
  const { numbers } = await articleNumbers(reviewed.text, draft, folder);

  const doc = values.reads.length ? readDoc(values.reads, values.doc) : undefined;
  const members = [...ops].map(([tab, list]) => {
    const found =
      doc?.tabs.find(({ name }) => new RegExp(String.raw`\b${tab}\b`).test(name)) ??
      (tab === "Material for Claude"
        ? doc?.tabs.find(({ name }) => name === "Workbook")
        : undefined);
    if (doc && !found) throw new NotRead(`no tab "${tab}" in the doc`);
    return edit(found?.body ?? `<body id of the tab "${tab}">`, list);
  });
  writeFileSync(paths[0], reviewed.text);
  writeFileSync(paths[1], draft);
  console.info(JSON.stringify(batchOf(doc?.id ?? "<doc id>", members)));
  console.error(`✓ ${pairs.length} changed in both files. From you: ${numbers.fromYou.percent}%`);
  for (const one of reset) {
    console.error(`! "${one}" is To review again: in the doc too, with the row of its part`);
  }
}

try {
  await main();
} catch (error) {
  console.error(`✗ ${/** @type {Error} */ (error).message}`);
  console.error("Nothing was written");
  process.exitCode = error instanceof Refused ? 1 : 2;
}
