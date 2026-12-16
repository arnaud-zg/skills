// Whose words the article is made of, and which of them the person has checked. Every word of
// article.md goes into one of four parts, which add up to the word count of the Words box:
//
//   exact       accepted quest text, in runs of 3 or more words the person typed
//   reworded    the rest of the accepted quest text: their ideas, in Claude's English
//   reviewed    Claude's text, on a passage whose own review is OK
//   unreviewed  everything else
//
// Exported markdown has no highlights, so the workbook's sections tell the parts apart. `exact` is a
// lower bound: what the person said by voice or in chat is in no box.
import { createHash } from "node:crypto";

import { readable, words } from "./length.mjs";
import { REVIEWS, section, unescape } from "./workbook.mjs";

const REVIEW = /^\**Review:\**\s*(.*)$/;
const THEIR_WORDS = /^\**Your words:\**\s*(.*)$/;
const CODE = /\bcode ([\da-f]{8})\b/;
const PROMPT_TABLE = /^\[Prompt [A-Z]\b.*\btable\b.*\]$/i;
const EXACT_RUN = 3;
// A shorter run can be shared by chance, so it does not make a passage theirs.
const PASSAGE_RUN = 8;

/**
 * @typedef {"heading" | "table" | "list" | "text"} Kind
 * @typedef {{ kind: Kind, text: string, words: string[] }} Block
 * @typedef {"OK" | "Not OK" | "To review" | "changed"} State `changed`: edited after its OK.
 * @typedef {{ text: string, state: State, words: number, why: string, rank: number, code?: string, dropdown: boolean }} Passage
 * @typedef {{ exact: number, reworded: number, reviewed: number, unreviewed: number, total: number, percent: number }} Parts
 */

/** A word without its case, marks and escapes. @param {string} word */
const plain = (word) =>
  word
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** @param {string} text */
const plainWords = (text) => words(text).map(plain);

/**
 * The blocks of a readable text. A list is one block, or one per item.
 * @param {string} text @param {{ items?: boolean }} [options] @returns {Block[]}
 */
export function blocks(text, { items = false } = {}) {
  /** @type {{ kind: Kind, lines: string[] }[]} */
  const found = [];
  let open = false;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^[\s>]+/, "").trimEnd();
    if (!line) {
      open = false;
      continue;
    }
    const last = found.at(-1);
    /** @type {Kind} */
    const kind = /^#{1,6} /.test(line)
      ? "heading"
      : line.startsWith("|")
        ? "table"
        : /^[-*+] /.test(line)
          ? "list"
          : "text";
    const marker = REVIEW.test(line) || THEIR_WORDS.test(line);
    const goesOn =
      (open && last?.kind === kind && kind !== "heading" && !(items && kind === "list")) ||
      (open && last?.kind === "list" && kind === "text") ||
      (!open && !items && last?.kind === "list" && kind === "list");
    if (goesOn && !marker) last?.lines.push(line);
    else found.push({ kind, lines: [line] });
    open = kind !== "heading" && !marker;
  }
  return found.map(({ kind, lines }) => {
    const whole = lines.join("\n");
    return { kind, text: whole, words: plainWords(whole) };
  });
}

/** @param {string[]} all @param {string[]} part */
const contains = (all, part) =>
  part.length > 0 && ` ${all.join(" ")} `.includes(` ${part.join(" ")} `);

/**
 * Which words sit in a run of `size` or more that one of the texts also holds.
 * @param {string[]} list @param {string[][]} texts @param {number} size
 */
function inRuns(list, texts, size) {
  /** @param {string[]} from @param {number} at */
  const gram = (from, at) => from.slice(at, at + size).join(" ");
  const known = new Set(
    texts.flatMap((text) =>
      Array.from({ length: Math.max(0, text.length - size + 1) }, (_, at) => gram(text, at)),
    ),
  );
  const kept = list.map(() => false);
  for (let at = 0; at + size <= list.length; at++) {
    if (known.has(gram(list, at))) kept.fill(true, at, at + size);
  }
  return kept;
}

/** The code of a passage's text: another text has another code. @param {string} text */
export const codeOf = (text) =>
  createHash("sha256").update(unescape(text).replace(/\s+/g, " ").trim()).digest("hex").slice(0, 8);

const FIRST_PERSON =
  /(?<![\p{L}'’])(i|me|my|mine|we|our|us|je|j|mon|ma|mes|moi|nous|notre|nos)(?![\p{L}])/iu;
const BOLD_CLAIM =
  /(?<!\p{L})(always|never|every|all|none|nobody|everyone|only|best|worst|most|must|should|better|faster|cheaper|safer|toujours|jamais|chaque|tous|seul|meilleur|doit)(?!\p{L})/iu;

/** What makes a passage worth a question, the most important first. @param {string} text */
function matter(text) {
  if (/\d/.test(text)) return { rank: 1, why: "a claim with a number" };
  if (FIRST_PERSON.test(text)) return { rank: 2, why: "your own story or opinion" };
  if (BOLD_CLAIM.test(text)) return { rank: 3, why: "a reader could contradict it" };
  return { rank: 4, why: "linking text" };
}

/** @typedef {{ block: Block, review?: string, code?: string, theirs: string[], used: number, text: string }} Linked */

/** @param {string} markdown @returns {{ linked: Linked[], problems: string[] }} */
function linkedPassages(markdown) {
  /** @type {Linked[]} */
  const linked = [];
  /** @type {string[]} */
  const problems = [];
  for (const block of blocks(readable(markdown))) {
    const line = unescape(block.text);
    const last = linked.at(-1);
    const review = REVIEW.exec(line)?.[1];
    const theirs = THEIR_WORDS.exec(line)?.[1];
    if (review !== undefined) {
      const state = REVIEWS.find((known) => review.startsWith(known));
      if (!last) problems.push(`"${line}" in Linking text has no passage above it`);
      else if (!state) {
        problems.push(
          `the review under "${excerpt(last.text)}" is "${review}", not ${REVIEWS.join(", ")}`,
        );
      } else Object.assign(last, { review: state, code: CODE.exec(review)?.[1] });
    } else if (theirs !== undefined) last?.theirs.push(...plainWords(theirs));
    else if (block.kind !== "heading") {
      linked.push({ block, theirs: [], used: 0, text: block.text });
    }
  }
  return { linked, problems };
}

/** @param {string} text */
export function excerpt(text) {
  const all = unescape(text)
    .replace(/[*_`|]/g, "")
    .split(/\s+/)
    .filter((word) => word && !/^[-:+]+$/.test(word));
  return all.slice(0, 9).join(" ") + (all.length > 9 ? "…" : "");
}

/** @param {Linked} one @returns {State} */
function stateOf({ review, code, text }) {
  if (review === "OK") return code === undefined || code === codeOf(text) ? "OK" : "changed";
  return review === "Not OK" ? "Not OK" : "To review";
}

/**
 * @param {string} article @param {string} workbook @param {import("./workbook.mjs").Text[]} texts
 */
export function authorship(article, workbook, texts) {
  const accepted = texts.map((text) => plainWords(readable(text.accepted)));
  const captions = plainWords(readable(section(workbook, "Visuals") ?? ""));
  const { linked, problems } = linkedPassages(section(workbook, "Linking text") ?? "");
  const tables = linked.filter(({ text }) => PROMPT_TABLE.test(unescape(text)));

  /** @typedef {{ words: string[], kind: Kind | "caption", mine?: boolean[], from?: Linked }} Part */
  /** @type {string[]} */
  const unknown = [];
  const parts = blocks(readable(article), { items: true })
    .filter((block) => block.words.length)
    .map(
      /** @returns {Part} */ (block) => {
        /** @type {Part} */
        const part = { words: block.words, kind: block.kind };
        if (block.kind === "heading") return part;
        part.from =
          linked.find((one) => one.block.words.join(" ") === block.words.join(" ")) ??
          linked.find((one) => contains(one.block.words, block.words));
        const quest =
          block.kind !== "table" && accepted.some((text) => contains(text, block.words));
        if (quest && (!part.from || block.words.length >= PASSAGE_RUN)) {
          return { ...part, from: undefined, mine: block.words.map(() => true) };
        }
        if (part.from) return part;
        if (block.kind === "table" && tables.length) {
          // The workbook names this table and keeps its numbers in a paste zone: they go in order.
          part.from = /** @type {Linked} */ (tables.shift());
          part.from.text = block.text;
          return part;
        }
        const caption = /^([*_])(?!\1).*[^*_]\1$/s.test(block.text);
        if (caption || contains(captions, block.words)) return { ...part, kind: "caption" };
        unknown.push(excerpt(block.text));
        return { ...part, mine: inRuns(block.words, accepted, PASSAGE_RUN) };
      },
    );

  // A heading follows the passage under it, and a caption the one above it.
  /** @param {number} at */
  const followed = (at) => {
    const body = (/** @type {Part} */ { kind }) => kind !== "heading" && kind !== "caption";
    const after = parts.slice(at + 1).find(body);
    return parts[at].kind === "caption"
      ? (parts.slice(0, at).reverse().find(body) ?? after)
      : after;
  };
  /** @type {string[]} */
  const theirs = [];
  let reviewed = 0;
  let unreviewed = 0;
  parts.forEach((part, at) => {
    const size = part.words.length;
    const follows = part.kind === "heading" || part.kind === "caption";
    const lead = follows ? followed(at) : part;
    if (lead?.from) {
      lead.from.used += size;
      if (stateOf(lead.from) !== "OK") unreviewed += size;
      else if (!follows && lead.from.theirs.length) theirs.push(...part.words);
      else reviewed += size;
    } else if (follows) {
      if (lead?.mine?.every(Boolean)) reviewed += size;
      else unreviewed += size;
    } else {
      const mine = part.words.filter((_, word) => part.mine?.[word]);
      theirs.push(...mine);
      unreviewed += size - mine.length;
    }
  });

  const typed = [
    ...texts.map((text) => plainWords(readable(text.own))),
    ...linked.map((one) => one.theirs),
  ];
  const exact = inRuns(theirs, typed, EXACT_RUN).filter(Boolean).length;
  const total = theirs.length + reviewed + unreviewed;
  /** @type {Parts} */
  const counted = {
    exact,
    reworded: theirs.length - exact,
    reviewed,
    unreviewed,
    total,
    // Rounded down, so that 60% is never shown before it is reached.
    percent: total ? Math.floor(((total - unreviewed) * 100) / total) : 0,
  };
  const passages = linked
    .filter((one) => one.used)
    .map((one) => {
      /** @type {Passage} */
      const passage = {
        text: excerpt(one.text),
        state: stateOf(one),
        words: one.used,
        ...matter(unescape(one.text)),
        dropdown: one.review !== undefined,
      };
      if (passage.state === "OK" && one.code === undefined) passage.code = codeOf(one.text);
      return passage;
    });
  // A Not OK counts wherever it is, even on a passage the draft does not hold yet.
  const refused = linked.filter((one) => stateOf(one) === "Not OK").map((one) => excerpt(one.text));
  return { counted, passages, refused, unknown, problems };
}

/** The words still to check to reach a share. @param {Parts} parts @param {number} share */
export const wordsTo = ({ total, unreviewed }, share) =>
  Math.max(0, Math.ceil((share * total) / 100) - (total - unreviewed));

/**
 * The passages to go through, the ones that matter most first, up to a share.
 * @param {Parts} parts @param {Passage[]} passages @param {number} share
 */
export function reviewList(parts, passages, share) {
  let left = wordsTo(parts, share);
  return passages
    .filter(({ state }) => state !== "OK")
    .sort((one, other) => one.rank - other.rank)
    .filter((passage) => {
      const needed = left > 0;
      if (needed) left -= passage.words;
      return needed;
    });
}
