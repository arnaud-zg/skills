// Whose words the article is made of, and which of them the person has checked. Every word of
// article.md goes into one of four parts, which add up to the word count of the Words box, photo
// credits aside:
//
//   exact       accepted quest text, in runs of 3 or more words the person typed
//   reworded    the rest of the accepted quest text: their ideas, in Claude's English
//               and what reuses, in runs of 8 or more words, a prefilled answer they picked OK for
//   reviewed    Claude's text, on a passage whose own review is OK, and a "(Claude suggestion)" they
//               picked OK for: it is never theirs
//               (exact and reworded also hold what the person said for a passage, once they kept it)
//   unreviewed  everything else
//
// A photo's credit is in none of them: nobody has to say it in their own words.
//
// Exported markdown has no highlights, so the workbook's sections tell the parts apart. `exact` is a
// lower bound: what the person said by voice or in chat is in no box.
import { createHash } from "node:crypto";

import { readable, words } from "./length.mjs";
import { REVIEW, REVIEWS, section, sectionLines, unescape } from "./workbook.mjs";

const THEIR_WORDS = /^\**Your words:\**\s*(.*)$/;
const SETTLED = /^\**Checked with you:\**\s*(your way|cut)\b/i;
const CODE = /\bcode ([\da-f]{8})\b/;
const PROMPT_TABLE = /^\[Prompt [A-Z]\b.*\btable\b.*\]$/i;
const EXACT_RUN = 3;
// A shorter run can be shared by chance, so it does not make a passage theirs.
const PASSAGE_RUN = 8;

/**
 * @typedef {"heading" | "table" | "list" | "text" | "code"} Kind
 * @typedef {{ kind: Kind, text: string, words: string[], end: number }} Block `end` is the number of its last line.
 * @typedef {"OK" | "Not OK" | "To review" | "changed"} State `changed`: edited after its OK.
 * @typedef {{ text: string, state: State, words: number, kind: Kind, section: string, personal: boolean, theirs: boolean, checked: boolean, why?: string, rank: number, code?: string, whole: string, hash: string }} Passage `whole` is its full text in the workbook, `hash` the code of what it says now. `words` leaves out those of an answer they approved.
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

// What stands for a code block once `foldCode` has taken it out.
const CODE_BLOCK = /^\uE000(\d+)$/;

/**
 * The text with each code block as one line, and as many lines as before: a code block is a passage
 * too, with its own review, and no word to count.
 * @param {string[]} lines
 */
function foldCode(lines) {
  /** @type {{ text: string, end: number }[]} */
  const code = [];
  const folded = [...lines];
  let fence = "";
  let start = 0;
  lines.forEach((line, at) => {
    const [, mark = "", rest = ""] = /^[\s>]*(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
    if (fence) {
      folded[at] = "";
      if (!mark.startsWith(fence) || rest.trim()) return;
      fence = "";
      code.push({ text: lines.slice(start + 1, at).join("\n"), end: at });
    } else if (mark && !(mark.startsWith("`") && rest.includes("`"))) {
      [fence, start] = [mark, at];
      folded[at] = `\uE000${code.length}`;
    }
  });
  return { code, folded: folded.join("\n") };
}

/**
 * The blocks of a readable text. A list is one block, or one per item.
 * @param {string} text @param {{ items?: boolean }} [options] @returns {Block[]}
 */
export function blocks(text, { items = false } = {}) {
  /** @type {{ kind: Kind, lines: string[], end: number }[]} */
  const found = [];
  let open = false;
  for (const [at, raw] of text.split("\n").entries()) {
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
          : CODE_BLOCK.test(line)
            ? "code"
            : "text";
    const marker = [REVIEW, THEIR_WORDS, SETTLED].some((mark) => mark.test(line));
    const goesOn =
      (open && last?.kind === kind && kind !== "heading" && !(items && kind === "list")) ||
      (open && last?.kind === "list" && kind === "text") ||
      (!open && !items && last?.kind === "list" && kind === "list");
    if (last && goesOn && !marker) {
      last.lines.push(line);
      last.end = at;
    } else found.push({ kind, lines: [line], end: at });
    open = kind !== "heading" && !marker;
  }
  return found.map(({ kind, lines, end }) => {
    const whole = lines.join("\n");
    return { kind, text: whole, words: kind === "code" ? [] : plainWords(whole), end };
  });
}

// "Photo by Jo Doe on Flickr.", with its links already read as text. The site starts with a capital
// or a number, so "a photo by the window on a cold day" is no credit.
const SITE = String.raw`[\p{Lu}\p{N}][\p{L}\p{N}-]*(?:\.[\p{L}\p{N}]+)*`;
const CREDIT = new RegExp(
  String.raw`(?<!\p{L})[Pp]hoto\s+by\s[^]{1,80}?\son\s+${SITE}(?: +\p{Lu}[\p{L}\p{N}-]*)*\.?`,
  "gu",
);

/** The words of a caption that say something: all but the photo's credit. @param {string} text */
const uncredited = (text) => plainWords(text.replace(CREDIT, " "));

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

/** Why a passage must be checked, the most important first. @param {string} text */
function claim(text) {
  if (/\d/.test(text)) return { rank: 1, why: "a claim with a number" };
  return BOLD_CLAIM.test(text) ? { rank: 2, why: "a reader could contradict it" } : { rank: 3 };
}

/** @typedef {{ block: Block, review?: string, code?: string, theirs: string[], checked: boolean, used: number, own: number, section: string, text: string, end: number, line?: number }} Linked `end` is the last line of the passage and of what is under it, `line` the one of its own review. */

/** @param {string} markdown @returns {{ linked: Linked[], problems: string[], settled: number }} */
function linkedPassages(markdown) {
  /** @type {Linked[]} */
  const linked = [];
  /** @type {string[]} */
  const problems = [];
  let settled = 0;
  const { code, folded } = foldCode(markdown.split("\n"));
  for (const found of blocks(readable(folded))) {
    const taken = CODE_BLOCK.exec(found.text)?.[1];
    const block = taken === undefined ? found : { ...found, ...code[Number(taken)] };
    const line = found.kind === "code" ? "" : unescape(block.text);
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
      } else {
        const own = CODE.exec(review)?.[1];
        // An older workbook has one review for a text and the code block under it.
        const above = last.block.kind === "code" ? linked.at(-2) : undefined;
        const shared = above && above.review === undefined && above.block.kind !== "code";
        if (shared && own === codeOf(above.text))
          Object.assign(above, { review: state, code: own });
        else {
          Object.assign(last, { review: state, code: own, line: block.end });
          if (shared && own === undefined) above.review = state;
        }
        last.end = block.end;
      }
    } else if (theirs !== undefined) {
      last?.theirs.push(...plainWords(theirs));
      if (last) last.end = block.end;
    } else if (SETTLED.test(line)) {
      settled += 1;
      if (last) last.end = block.end;
      if (last && /your way/i.test(line)) last.checked = true;
    } else if (block.kind !== "heading") {
      linked.push({
        block,
        theirs: [],
        checked: false,
        used: 0,
        own: 0,
        section: "",
        text: block.text,
        end: block.end,
      });
    }
  }
  return { linked, problems, settled };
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
 * @param {import("./workbook.mjs").Answer[]} [answers]
 * @param {boolean} [allOk] Count as if the person picked OK for every passage and answer.
 */
export function authorship(article, workbook, texts, answers = [], allOk = false) {
  const passageState = (/** @type {Linked} */ one) => (allOk ? "OK" : stateOf(one));
  /** @param {boolean} suggestion */
  const approved = (suggestion) =>
    answers
      .filter(({ review, suggested }) => (allOk || review === "OK") && suggested === suggestion)
      .map(({ text }) => plainWords(readable(text)));
  const answered = approved(false);
  const suggestions = approved(true);
  const accepted = texts.map((text) => plainWords(readable(text.accepted)));
  const captions = plainWords(readable(section(workbook, "Visuals") ?? ""));
  const { linked, problems, settled } = linkedPassages(section(workbook, "Linking text") ?? "");
  const tables = linked.filter(({ text }) => PROMPT_TABLE.test(unescape(text)));

  /** @typedef {{ words: string[], kind: Kind | "caption", title?: string, mine?: boolean[], from?: Linked }} Part */
  /** @type {string[]} */
  const unknown = [];
  const parts = blocks(readable(article), { items: true })
    .filter((block) => block.words.length)
    .map(
      /** @returns {Part} */ (block) => {
        const said = uncredited(block.text);
        // A credit is a caption even when nothing marks it.
        const caption =
          !said.length ||
          /^([*_])(?!\1).*[^*_]\1$/s.test(block.text) ||
          contains(captions, block.words);
        /** @type {Part} */
        const part = { words: caption ? said : block.words, kind: block.kind };
        if (block.kind === "heading") {
          const title = /^# /.test(block.text)
            ? undefined
            : excerpt(block.text.replace(/^#+ /, ""));
          return { ...part, title };
        }
        part.from =
          linked.find((one) => one.block.words.join(" ") === block.words.join(" ")) ??
          linked.find((one) => contains(one.block.words, block.words));
        const quest =
          block.kind !== "table" && accepted.some((text) => contains(text, block.words));
        if (quest && (!part.from || block.words.length >= PASSAGE_RUN)) {
          return { ...part, from: undefined, mine: part.words.map(() => true) };
        }
        if (part.from) return part;
        if (block.kind === "table" && tables.length) {
          // The workbook names this table and keeps its numbers in a paste zone: they go in order.
          part.from = /** @type {Linked} */ (tables.shift());
          part.from.text = block.text;
          part.from.block = { ...part.from.block, kind: "table" };
          return part;
        }
        if (caption) return { ...part, kind: "caption" };
        const mine = inRuns(block.words, [...accepted, ...answered], PASSAGE_RUN);
        if (!mine.every(Boolean)) unknown.push(excerpt(block.text));
        return { ...part, mine };
      },
    )
    .filter((part) => part.words.length);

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
  let under = "the opening";
  parts.forEach((part, at) => {
    const size = part.words.length;
    const follows = part.kind === "heading" || part.kind === "caption";
    const lead = follows ? followed(at) : part;
    under = part.title ?? under;
    if (lead?.from) {
      if (!follows) {
        lead.from.section ||= under;
        lead.from.used += size;
      }
      const state = passageState(lead.from);
      if (follows || state === "Not OK") {
        if (state === "OK") reviewed += size;
        else unreviewed += size;
      } else if (state === "OK" && lead.from.theirs.length) theirs.push(...part.words);
      else {
        const mine = inRuns(part.words, answered, PASSAGE_RUN);
        const agreed = inRuns(part.words, suggestions, PASSAGE_RUN);
        const own = part.words.filter((_, word) => mine[word]);
        const read = part.words.filter(
          (_, word) => !mine[word] && (state === "OK" || agreed[word]),
        );
        theirs.push(...own);
        lead.from.own += own.length;
        reviewed += read.length;
        unreviewed += size - own.length - read.length;
      }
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
    percent: total ? Math.floor((theirs.length * 100) / total) : 0,
  };
  // A code block has no word to count, so it is there by its text.
  const source = article.replace(/\s+/g, " ");
  const passages = linked
    .filter(
      (one) =>
        one.used ||
        (one.block.kind === "code" && source.includes(one.text.replace(/\s+/g, " ").trim())),
    )
    .map((one) => {
      /** @type {Passage} */
      const passage = {
        text: excerpt(one.text),
        state: passageState(one),
        words: one.used - one.own,
        kind: one.block.kind,
        section: one.section,
        personal: FIRST_PERSON.test(unescape(one.text)),
        theirs: one.theirs.length > 0,
        checked: one.checked,
        whole: one.block.text,
        hash: codeOf(one.text),
        ...claim(unescape(one.text)),
      };
      if (passage.state === "OK" && one.code === undefined) passage.code = passage.hash;
      return passage;
    });
  // A Not OK counts wherever it is, even on a passage the draft does not hold yet.
  const refused = linked
    .filter((one) => passageState(one) === "Not OK")
    .map((one) => excerpt(one.text));
  // An answer is fixed, never stretched: a longer text holds ideas that are not theirs.
  const stretched = linked
    .filter((one) => one.used && one.theirs.length && one.used > one.theirs.length * 1.5)
    .map((one) => excerpt(one.text));
  return { counted, passages, settled, refused, unknown, stretched, problems };
}

/** What to write after "Review:", for an OK. @param {string} code */
export const okWith = (code) => `OK · code ${code}`;

/** The passages of the linking text. @param {string} workbook */
export const passagesOf = (workbook) =>
  linkedPassages(section(workbook, "Linking text") ?? "").linked.map((one) => ({
    ...one,
    state: stateOf(one),
  }));

/**
 * The workbook with the review that `pick` gives for a passage, and nothing else changed. It reads
 * its own result again, and stops when one line is not where it must be.
 * @param {string} workbook
 * @param {(passage: Linked, at: number) => string | undefined} pick Such as "OK · code 3f9a1c2b".
 */
export function withReviews(workbook, pick) {
  const part = sectionLines(workbook, "Linking text");
  if (!part) return { text: workbook, written: 0 };
  const { linked } = linkedPassages(part.lines.join("\n"));
  const wanted = linked.map(pick);
  const lines = workbook.split(/\r?\n/);
  // From the last one up, so that the numbers of the lines above still hold.
  for (let at = linked.length - 1; at >= 0; at--) {
    if (wanted[at] === undefined) continue;
    const review = `**Review:** ${wanted[at]}`;
    const { line, end } = linked[at];
    if (line !== undefined) lines[part.start + line] = review;
    else lines.splice(part.start + end + 1, 0, "", review);
  }
  const text = lines.join("\n");
  const after = passagesOf(text);
  const wrong = linked.findIndex((one, at) => {
    const now = after[at];
    const said = now?.code ? okWith(now.code) : now?.review;
    return now?.text !== one.text || (wanted[at] !== undefined && said !== wanted[at]);
  });
  if (wrong >= 0 || after.length !== linked.length) {
    throw new Error(`the review of "${excerpt(linked[Math.max(0, wrong)].text)}" does not line up`);
  }
  return { text, written: wanted.filter((one) => one !== undefined).length };
}

/**
 * An export with the codes of the workbook saved before, under each passage whose text is the same.
 * A passage that changed, or that the doc says To review or Not OK, gets nothing.
 * @param {string} fresh @param {string} saved
 */
export function carryCodes(fresh, saved) {
  /** @type {Map<string, string>} */
  const kept = new Map();
  for (const one of linkedPassages(section(saved, "Linking text") ?? "").linked) {
    // A table named in brackets has the code of its numbers, which are not here.
    const named = PROMPT_TABLE.test(unescape(one.text));
    if (one.code && one.review === "OK" && (named || one.code === codeOf(one.text))) {
      kept.set(one.text, one.code);
    }
  }
  return withReviews(fresh, ({ review, code, text }) => {
    const known = code === undefined && (review ?? "OK") === "OK" ? kept.get(text) : undefined;
    return known && okWith(known);
  }).text;
}

/** The words the person still has to say to reach a share. @param {Parts} parts @param {number} share */
export const wordsTo = ({ total, exact, reworded }, share) =>
  Math.max(0, Math.ceil((share * total) / 100) - exact - reworded);

export const MOST_TOPICS = 7;
export const MOST_CHECKS = 5;
// A topic is one question, so a long section is cut: the smallest size that reaches the share wins.
const TOPIC_WORDS = [160, 240, 400, Infinity];

/** @typedef {{ section: string, passages: string[], words: number, share: number }} Topic */

/**
 * Neighbours of one section together, up to a size. The most words first.
 * @param {Passage[]} passages @param {number} size
 */
function grouped(passages, size) {
  /** @type {{ section: string, passages: string[], words: number }[]} */
  const groups = [];
  for (const { section: under, text, words: count } of passages) {
    const last = groups.at(-1);
    if (last?.section === under && last.words + count <= size) {
      last.passages.push(text);
      last.words += count;
    } else groups.push({ section: under, passages: [text], words: count });
  }
  return groups.sort((one, other) => other.words - one.words);
}

/**
 * Part 1, "You talk, I write": the fewest topics that bring the person's share to `target`, from the
 * passages with their stories and opinions, or from all the prose when those are not enough. Each
 * share supposes an answer as long as the text it replaces, so the script runs again after each one.
 * @param {Parts} parts @param {Passage[]} passages @param {number} target
 */
export function talk(parts, passages, target) {
  const need = wordsTo(parts, target);
  const answered = passages.filter(
    ({ theirs, checked, state }) => theirs && !checked && state === "OK",
  );
  const open = passages.filter(
    ({ theirs, kind, words: left }) => !theirs && left > 0 && kind !== "table",
  );
  const room = Math.max(1, MOST_TOPICS - answered.length);
  /** @type {Omit<Topic, "share">[]} */
  let chosen = [];
  let brought = 0;
  search: for (const pool of [open.filter(({ personal }) => personal), open]) {
    for (const size of TOPIC_WORDS) {
      chosen = [];
      brought = 0;
      for (const topic of grouped(pool, size).slice(0, room)) {
        if (brought >= need) break;
        chosen.push(topic);
        brought += topic.words;
      }
      if (brought >= need) break search;
    }
  }
  let said = parts.exact + parts.reworded;
  return {
    target,
    answered: answered.length,
    of: answered.length + chosen.length,
    reaches: brought >= need,
    topics: chosen.map((topic) => {
      said += topic.words;
      return { ...topic, share: Math.floor((said * 100) / parts.total) };
    }),
    // Written from an answer, and not kept yet, or changed since.
    toKeep: passages.filter(({ theirs, state }) => theirs && state !== "OK").map((one) => one.text),
  };
}

/**
 * Part 2, "What to review": at most 5 of Claude's passages that claim something, then what is left
 * to read once. A passage they agreed with, rewrote or cut stays counted in the 5.
 * @param {Passage[]} passages @param {number} settled
 */
export function toReview(passages, settled) {
  const claims = passages.filter(({ theirs, why, words: left }) => !theirs && left > 0 && why);
  const agreed = claims.filter(({ state }) => state === "OK").length;
  const check = claims
    .filter(({ state }) => state !== "OK")
    .sort((one, other) => one.rank - other.rank)
    .slice(0, Math.max(0, MOST_CHECKS - agreed - settled));
  return {
    check: check.map(({ text, state, words: count, why }) => ({
      passage: text,
      state,
      words: count,
      why,
    })),
    readOnce: passages
      .filter((one) => !one.theirs && one.words > 0 && one.state !== "OK" && !check.includes(one))
      .map(({ text }) => text),
  };
}
