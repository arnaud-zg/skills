// Reads a workbook exported as markdown. The headings, columns and labels below are the ones
// `template.md`, `template-plan.md` and `template-notes.md` use: they share one contract, and
// workbook.unit.test.ts runs this on the whole template so that neither can change alone.

import { parseLength } from "./length.mjs";

export const SECTIONS = [
  "0. Game plan",
  "1. Article blueprint",
  "2. What you said, section by section",
  "3. Writing quests",
  "4. Visuals",
  "5. Prompts to run",
  "6. Still to verify",
  "7. Linking text",
  "8. Feedback",
];
export const COLUMNS = ["Done?", "Step", "Time", "Exactly what to do", "Done when"];
// A workbook in chapters has this table on its dashboard, and each chapter is a tab that starts with
// "# Chapter N". The exports are joined in that order. A workbook in one tab has neither.
export const CHAPTER_COLUMNS = ["Chapter", "Status"];
/** Only one chapter is open: the first that is not closed. @param {number} at @param {number} open */
export const chapterStatus = (at, open) =>
  at < open ? "Closed" : at === open ? "Open" : `Opens after chapter ${at - 1}`;
export const STATES = /** @type {const} */ (["To do", "In review", "Done"]);
// "Create the draft" ("Save and publish" in an older workbook) is Done once the draft is on the
// platform. A dropdown with no Done says it in its "Done when": "Draft created:". "Live:" holds the
// post's link, which can come later.
export const RELEASES = /** @type {const} */ (["Not ready", "Ready", "Done"]);
export const REVIEWS = /** @type {const} */ (["To review", "OK", "Not OK"]);
export const PASS_MARK = 8;

const RELEASE = /save and publish|create the draft/i;
const LIVE = /^\W*Live:/;
const CREATED = /^\W*Draft created:/i;
const QUEST = /^### (Quest \d+|Example openers)/;
const MINUTES = /\((\d+) min\)\s*$/;
// The first workbooks label the openers' box "Example openers." under a heading of its own.
const ANSWER = /^\*\*(?:Your answer|(Example openers))\.\*\*/;
const EMPTY_BOX = /^(Example \d+: )?write here\.$/i;
const ZONE = /^\*\*Paste zone: Prompt ([A-Z]) output \(JSON\)\*\*/;
const EMPTY_ZONE = "Paste here.";
const LENGTH = /^[-*] \*\*Length:\*\*(.*)$/;
const MAP_AGREED = /^\**Section map agreed:\**\s*(.*)$/;
/** The line under a passage, or under a prefilled answer. */
export const REVIEW = /^\**Review:\**\s*(.*)$/;
// What Claude proposes on its own. An OK makes it reviewed text, never the person's.
const SUGGESTION = /Claude suggestion/i;
// The tables of the read-aloud chapter: one row per part of the draft, one per claim.
export const ROWS = /** @type {const} */ ({
  part: ["Part of the draft", "Review", "What is wrong"],
  claim: ["What the article says", "Review", "What is wrong"],
});
// Claude's working tab, the last one: it is no chapter. Under its "### Chapter N" headings, the game
// plan has the steps of each chapter.
const MATERIAL = /^# 📦 /u;
const NOTHING_TO_DO = /^You have nothing to do here\b/;
const PLANNED = /^### Chapter (\d+)$/;
const CHAPTER = /^#{1,2} (?:\d+\. )?Chapter (\d+)\b/;
// The navigation bar on the first line of every tab, such as "**🏠 Workbook** · Chapter 1".
const BAR = /^\s*[[*_]*🏠 .*(?:\r?\n\s*)*/u;
const FENCE = /^(`{3,}|~{3,})/;
// What the exam adds around a box: exam.md spells both labels.
const GRADE = /^\*\*Your grade: (\d+(?:\.\d+)?)\/10\b/;
const ESTIMATE = /·?\s*(\d+(?:\.\d+)?)\/10 if accepted/;
const CORRECTED = /^\*\*Corrected by Claude:\*\*\s*(.*)$/;
// What closes a quest: its "Next" link, a heading or a rule. A correction closes the box too.
const END = /^(\*\*Next:\*\*|#{1,6} |---+\s*$)/;

/**
 * @typedef {{ name: string, state: string, live?: boolean, chapter?: number, time?: string }} Step
 * @typedef {{ name: string, filled: boolean, grade?: number, review?: string, estimate?: number, note?: string, chapter?: number }} Quest
 * @typedef {{ name: string, own: string, accepted: string }} Text A box's words as markdown: theirs, and the accepted version, empty until there is one.
 * @typedef {{ prompt: string, state: "empty" | "filled" | "invalid", json?: unknown, error?: string, chapter?: number }} Zone
 * @typedef {{ name: string, text: string, suggested: boolean, review: string, note?: string, chapter?: number }} Answer Prefilled by Claude, for the person to review.
 * @typedef {{ kind: "part" | "claim", name: string, review: string, note?: string }} Row
 * @typedef {{ open: number, of: number, wrong?: { chapter: number, status: string }, missing: number[], material: boolean }} Chapters `material`: Claude's working tab is there. `open` is the first not closed, one more than the last when all are. `missing` have no text.
 * @typedef {{ steps: Step[], quests: Quest[], zones: Zone[], texts: Text[], answers: Answer[], rows: Row[], layout: string[], length?: import("./length.mjs").Length, mapAgreed?: boolean, chapters?: Chapters }} Workbook `mapAgreed` is left out when there is no section map.
 */

/** @type {Record<string, string>} */
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/**
 * Undoes the export's escaping in one pass. `\"` stays: it belongs to the JSON.
 * @param {string} text
 */
export const unescape = (text) =>
  text.replace(
    /\\([!#-/:-@[-`{-~])|&#(\d+);|&#x([\da-f]+);|&(amp|lt|gt|quot|apos|nbsp);/gi,
    (_, mark, decimal, hex, name) =>
      mark ??
      (name
        ? ENTITIES[name.toLowerCase()]
        : String.fromCodePoint(decimal ? Number(decimal) : parseInt(hex, 16))),
  );

/** A tab's markdown without its navigation bar, which is never content. @param {string} text */
export const withoutBar = (text) => text.replace(BAR, "");

/** The number of the chapter a tab holds, from its first heading. @param {string} text */
export const chapterOf = (text) => {
  const found = /^# Chapter (\d+)\b/.exec(/^#{1,6} .*/m.exec(text)?.[0] ?? "")?.[1];
  return found === undefined ? undefined : Number(found);
};

/** Whether a tab is Claude's material, from its first lines. @param {string} text */
export const isMaterial = (text) =>
  text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, 3)
    .some((line) => MATERIAL.test(line) || NOTHING_TO_DO.test(line));

const TOC_LINE = /^\s*(?:[-*+]|\d+\.)\s+\[.*\]\([^)]*\)\s*$/;

/**
 * Claude's material without its title, its "nothing to do" line and its table of contents, which is
 * exported as a code block or as a list of links. In the saved file they would say that all that
 * follows is material.
 * @param {string} text
 */
export function withoutHead(text) {
  if (!isMaterial(text)) return text;
  const lines = text.split(/\r?\n/);
  let toc = false;
  const start = lines.findIndex((line) => {
    if (toc) {
      if (/^`{3,}\s*$/.test(line)) toc = false;
      return false;
    }
    if (/^`{3,}toc\s*$/.test(line)) return !(toc = true);
    return ![MATERIAL, NOTHING_TO_DO, TOC_LINE, /^\s*$/].some((head) => head.test(line));
  });
  return start < 0 ? "" : lines.slice(start).join("\n");
}

/** @param {string} row */
const cells = (row) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

/**
 * The lines of text in the box under a label, quoted, in a code block or plain.
 * @param {string[]} lines @param {number} label @param {(line: string) => string} [read]
 */
function box(lines, label, read = unescape) {
  const content = [];
  let fence = "";
  for (const line of lines.slice(label + 1)) {
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence)) fence = "";
      else content.push(line);
    } else if (mark) fence = mark;
    else if (END.test(line) || CORRECTED.test(line)) break;
    else if (GRADE.test(line)) continue;
    else content.push(read(line.replace(/^> ?/, "")));
  }
  return content.map((line) => line.trim()).filter(Boolean);
}

/**
 * What the exam wrote around the box under a label.
 * @param {string[]} lines @param {number} label
 */
function exam(lines, label) {
  const rest = lines.slice(label + 1);
  const end = rest.findIndex((line) => END.test(line));
  const around = end < 0 ? rest : rest.slice(0, end);
  /** @param {RegExp} mark */
  const read = (mark) => around.map((line) => mark.exec(line)?.[1]).find(Boolean);
  const grade = read(GRADE);
  const corrected = read(CORRECTED)?.trim();
  // The person may write a note on the same line, after the dropdown.
  const estimate = ESTIMATE.exec(corrected ?? "")?.[1];
  const line = corrected?.replace(ESTIMATE, " ").trim();
  const review = REVIEWS.find((known) => line?.startsWith(known)) ?? line;
  return {
    grade: grade === undefined ? undefined : Number(grade),
    review,
    estimate: estimate === undefined ? undefined : Number(estimate),
    note: line?.slice(review?.length).replace(/^[\s·:,-]+/, "") || undefined,
  };
}

/**
 * The words in and under a box, as markdown.
 * @param {string[]} lines @param {number} label @param {Quest} quest @returns {Text}
 */
function texts(lines, label, { name, filled, grade = 0, review }) {
  /** @param {number} at */
  const read = (at) => box(lines, at, (line) => line).join("\n");
  const own = filled ? read(label) : "";
  const under = lines.slice(label + 1).findIndex((line) => END.test(line) || CORRECTED.test(line));
  const correction = under < 0 ? "" : lines[label + 1 + under];
  if (review === "OK") {
    const corrected = CORRECTED.test(correction) ? read(label + 1 + under) : "";
    return { name, own, accepted: corrected || own };
  }
  return { name, own, accepted: review === undefined && grade >= PASS_MARK ? own : "" };
}

/** What a box counts for: see `score`. @param {Quest} quest */
export const countsFor = ({ grade = 0, review, estimate }) =>
  review === "OK" ? (estimate ?? Math.max(grade, PASS_MARK)) : grade;

/**
 * The markdown of a section, by its title: older workbooks number the same sections otherwise.
 * @param {string} text @param {string} title
 */
export const section = (text, title) => sectionLines(text, title)?.lines.join("\n");

/** The same, with the number of the first line. @param {string} text @param {string} title */
export function sectionLines(text, title) {
  const titles = SECTIONS.map((one) => one.replace(/^\d+\. /, ""));
  const lines = text.split(/\r?\n/);
  /** @param {string} line */
  const heading = (line) => /^## \d+\. (.+?)\s*$/.exec(line)?.[1];
  const start = lines.findIndex((line) => heading(line) === title);
  if (start < 0) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex(
    (line) => titles.includes(heading(line) ?? "") || CHAPTER.test(line) || MATERIAL.test(line),
  );
  return { start: start + 1, lines: end < 0 ? rest : rest.slice(0, end) };
}

/** The lessons come after the post: they never hold the article under 100%. @param {Step} step */
export const isExtra = ({ name }) => /lessons/i.test(name);

/**
 * Whether a step needs nothing more: Ready says the article may go out, not that it is out.
 * @param {Step} step
 */
export const isDone = ({ state, live }) => state === "Done" || (state === "Ready" && live === true);

/**
 * The scoreboard's numbers. A box counts for its own grade until its correction is OK, then for
 * that correction's estimate. An OK whose estimate is gone counts for the pass mark at least: the
 * grade above the box is the one of the old text. `pending` is the average if every correction To
 * review became OK.
 * @param {Pick<Workbook, "steps" | "quests">} workbook
 */
export function score({ steps, quests }) {
  const counted = steps.filter((step) => !isExtra(step));
  const graded = quests.filter((quest) => quest.grade !== undefined);
  /** @param {string[]} accepted */
  const average = (accepted) => {
    const total = graded.reduce((sum, { grade = 0, review = "", estimate }) => {
      const floor = review === "OK" ? Math.max(grade, PASS_MARK) : grade;
      return sum + (accepted.includes(review) ? (estimate ?? floor) : grade);
    }, 0);
    return graded.length ? Math.round((total / graded.length) * 10) / 10 : undefined;
  };
  const waiting = graded.some(
    ({ review, estimate }) => review === "To review" && estimate !== undefined,
  );
  return {
    grade: average(["OK"]),
    pending: waiting ? average(["OK", "To review"]) : undefined,
    passing: quests.filter(({ grade = 0, review }) => grade >= PASS_MARK || review === "OK").length,
    boxes: quests.length,
    done: counted.filter(isDone).length,
    steps: counted.length,
  };
}

/** @param {string} text */
const stateOf = (text) => REVIEWS.find((known) => text.startsWith(known)) ?? text;

/**
 * The prefilled answers: a quote with a Review line under it, anywhere but in the linking text.
 * @param {string[]} lines @returns {Answer[]}
 */
function prefilled(lines) {
  /** @type {Answer[]} */
  const found = [];
  /** @type {string[]} */
  let quote = [];
  /** @type {Answer | undefined} */
  let refused;
  /** @type {number | undefined} */
  let chapter;
  let name = "";
  let fence = "";
  let linking = false;
  // The level of the heading that says "(Claude suggestion)": it holds for all that is under it.
  let under = 0;
  let suggested = false;
  let quoting = false;
  for (const raw of lines) {
    const mark = FENCE.exec(raw)?.[1];
    if (fence || mark) {
      if (!fence) fence = mark ?? "";
      else if (mark?.startsWith(fence)) fence = "";
      continue;
    }
    const line = raw.trim();
    const level = /^#{1,6}(?= )/.exec(line)?.[0].length;
    if (level) {
      name = unescape(line.slice(level + 1));
      const tab = CHAPTER.exec(line)?.[1];
      if (tab || level === 1) chapter = tab ? Number(tab) : undefined;
      if (level <= 2) linking = /^## \d+\. Linking text$/.test(line);
      if (level <= under) under = 0;
      if (!under && SUGGESTION.test(name)) under = level;
      [quote, suggested, quoting, refused] = [[], false, false, undefined];
      continue;
    }
    if (linking || !line) continue;
    const review = REVIEW.exec(line)?.[1];
    if (SUGGESTION.test(line)) suggested = true;
    if (line.startsWith(">")) {
      if (!quoting) quote = [];
      quote.push(line.replace(/^> ?/, ""));
      refused = undefined;
    } else if (review !== undefined && quote.length) {
      const text = unescape(review).trim();
      const state = stateOf(text);
      const rest = text.slice(state.length).replace(/^[\s·:,-]+/, "");
      const answer = {
        name,
        text: quote.join("\n"),
        suggested: suggested || under > 0,
        review: state,
        // "from Quest 4" is where the answer comes from, not what is wrong with it.
        note: /^from\b/i.test(rest) ? undefined : rest || undefined,
        ...(chapter && { chapter }),
      };
      found.push(answer);
      refused = state === "Not OK" ? answer : undefined;
      [quote, suggested] = [[], false];
    } else if (END.test(line) || CORRECTED.test(line)) {
      [quote, suggested, refused] = [[], false, undefined];
    } else if (refused) refused.note ??= unescape(line);
    quoting = line.startsWith(">");
  }
  return found;
}

/** A cell's text: each row links to its place in the draft. @param {string} cell */
const label = (cell) => unescape(cell.replace(/\[((?:\\.|[^\]\\])+)\]\([^)]*\)/g, "$1"));

/** The rows of the read-aloud chapter's two tables. @param {string[]} lines @returns {Row[]} */
function readRows(lines) {
  /** @type {Row[]} */
  const found = [];
  /** @type {Row["kind"] | undefined} */
  let kind;
  for (const line of lines) {
    if (!line.startsWith("|")) {
      kind = undefined;
      continue;
    }
    const [name, review = "", note] = cells(line);
    const head = cells(line).join("|");
    if (head === ROWS.part.join("|")) kind = "part";
    else if (head === ROWS.claim.join("|")) kind = "claim";
    else if (kind && !/^:?-+:?$/.test(name)) {
      found.push({ kind, name: label(name), review, note: unescape(note ?? "") || undefined });
    }
  }
  return found;
}

/** @param {string} prompt @param {string[]} content @returns {Zone} */
function zone(prompt, content) {
  // A terminal wraps long strings when they are copied, so a line break is a space again.
  const text = content.join(" ");
  if (!text || text === EMPTY_ZONE) return { prompt, state: "empty" };
  try {
    return { prompt, state: "filled", json: JSON.parse(text) };
  } catch (error) {
    return { prompt, state: "invalid", error: /** @type {Error} */ (error).message };
  }
}

/** @param {string} text @returns {Workbook} */
export function parseWorkbook(text) {
  const lines = text.split(/\r?\n/);
  /** @type {Workbook} */
  const found = {
    steps: [],
    quests: [],
    zones: [],
    texts: [],
    answers: prefilled(lines),
    rows: readRows(lines),
    layout: [],
  };
  for (const { name, review } of [...found.answers, ...found.rows]) {
    if (REVIEWS.some((known) => known === review)) continue;
    found.layout.push(`the review of "${name}" is "${review}", not ${REVIEWS.join(", ")}`);
  }
  /** @type {string[]} */
  const headings = [];
  let quest = "";
  let questMinutes = 0;
  let stepMinutes = 0;
  let table = false;
  let columns = false;
  let fence = "";
  /** @type {number | undefined} */
  let chapter;
  /** @type {string[] | undefined} */
  let statuses;
  /** @type {number | undefined} */
  let planned;
  let material = false;
  let listing = false;
  const opened = new Set();

  lines.forEach((line, at) => {
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence)) fence = "";
      return;
    }
    if (mark) {
      fence = mark;
      return;
    }
    const length = LENGTH.exec(line)?.[1];
    if (length) found.length ??= parseLength(unescape(length));
    const agreed = MAP_AGREED.exec(line)?.[1];
    if (agreed !== undefined) found.mapAgreed ??= /^Yes\b/i.test(agreed);
    const tab = CHAPTER.exec(line)?.[1];
    if (tab) opened.add((chapter = Number(tab)));
    else if (/^(?:# |## 0\. )/.test(line)) chapter = undefined;
    if (MATERIAL.test(line) || NOTHING_TO_DO.test(line)) material = true;
    if (line.startsWith("#")) planned = Number(PLANNED.exec(line)?.[1] ?? 0) || chapter;
    if (line.startsWith("## ")) headings.push(line.slice(3).trim());
    if (/^#{1,3} /.test(line)) quest = QUEST.exec(line)?.[1] ?? "";
    if (QUEST.test(line)) questMinutes += Number(MINUTES.exec(line)?.[1] ?? 0);

    if (!line.startsWith("|")) listing = false;
    else if (listing) {
      const status = cells(line).at(-1) ?? "";
      if (!/^:?-+:?$/.test(status)) statuses?.push(status);
    } else if (!statuses && cells(line).join("|") === CHAPTER_COLUMNS.join("|")) {
      listing = true;
      statuses = [];
    }

    if (!line.startsWith("|")) table = false;
    else if (table) {
      const [state, name, time, , doneWhen = ""] = cells(line);
      if (!/^:?-+:?$/.test(state)) {
        const release = RELEASE.test(name);
        const created = release && state === "Ready" && CREATED.test(doneWhen);
        const step = {
          name,
          state: created ? "Done" : state,
          ...(/\d/.test(time) && { time }),
          ...(planned && { chapter: planned }),
        };
        found.steps.push(release ? { ...step, live: LIVE.test(doneWhen) } : step);
        if (/writing quests|golden path/i.test(name)) stepMinutes += parseInt(time, 10) || 0;
        const states = release ? RELEASES : STATES;
        if (!states.some((known) => known === state)) {
          found.layout.push(`"${name}" is "${state}", not ${states.join(", ")}`);
        }
      }
    } else if (cells(line).join("|") === COLUMNS.join("|")) table = columns = true;

    const label = ANSWER.exec(line);
    const name = label?.[1] ?? quest;
    if (label && name) {
      const answer = box(lines, at);
      const filled = answer.length > 0 && !answer.some((part) => EMPTY_BOX.test(part));
      const marks = exam(lines, at);
      const { review } = marks;
      found.quests.push({ name, filled, ...marks, ...(chapter && { chapter }) });
      found.texts.push(texts(lines, at, { name, filled, ...marks }));
      if (review !== undefined && !REVIEWS.some((known) => known === review)) {
        found.layout.push(`the review of ${name} is "${review}", not ${REVIEWS.join(", ")}`);
      }
    }
    const prompt = ZONE.exec(line)?.[1];
    if (prompt) found.zones.push({ ...zone(prompt, box(lines, at)), ...(chapter && { chapter }) });
  });

  // A saved workbook has lost the tab's title: the game plan says that the material is there.
  material ||= found.steps.length > 0;
  const list = /** @type {string[] | undefined} */ (statuses);
  if (list) {
    const first = list.findIndex((status) => status !== "Closed");
    const open = (first < 0 ? list.length : first) + 1;
    const wrong = list.findIndex((status, at) => status !== chapterStatus(at + 1, open));
    const tabs = list.map((_, at) => at + 1);
    found.chapters = {
      open,
      of: list.length,
      missing: tabs.filter((at) => !opened.has(at)),
      material,
    };
    if (wrong >= 0) {
      const status = chapterStatus(wrong + 1, open);
      found.chapters.wrong = { chapter: wrong + 1, status };
      found.layout.push(`chapter ${wrong + 1} is "${list[wrong]}", not "${status}"`);
    }
    found.layout.push(...found.chapters.missing.map((at) => `no "# Chapter ${at}" tab`));
    if (!material) found.layout.push('no "# 📦 Material for Claude" tab');
  }

  // A workbook with no chapters may be an older one: it numbers the same sections otherwise, and
  // everything here reads them by their title.
  /** @param {string} heading */
  const title = (heading) => heading.replace(/^\d+\. (?:.*(?=game plan$))?/i, "").toLowerCase();
  const titles = headings.map(title);
  const missing = SECTIONS.filter((one) =>
    list ? !headings.includes(one) : !titles.includes(title(one)),
  );
  found.layout.push(...missing.map((section) => `no "## ${section}" heading`));
  const known = headings.filter((heading) => SECTIONS.includes(heading));
  // The material is the last tab, so its sections come after those of the chapters.
  if (list && !missing.length && known.length !== SECTIONS.length) {
    found.layout.push("a section is there twice");
  }
  if (stepMinutes && questMinutes > stepMinutes) {
    found.layout.push(`the quests take ${questMinutes} min, but their step gives ${stepMinutes}`);
  }
  if (!columns) found.layout.push(`no table with the columns ${COLUMNS.join(" | ")}`);

  const seen = new Set();
  for (const one of found.zones) {
    if (seen.has(one.prompt)) {
      one.state = "invalid";
      one.error = "two paste zones carry this letter";
    }
    seen.add(one.prompt);
  }
  return found;
}
