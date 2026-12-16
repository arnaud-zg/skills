// Reads a workbook exported as markdown. The headings, columns and labels below are the ones
// `template.md` uses: the two share one contract, and workbook.unit.test.ts runs this on the
// template so that neither can change alone.

export const SECTIONS = [
  "0. Game plan",
  "1. Article blueprint",
  "2. What you said, section by section",
  "3. Writing quests",
  "4. Visuals",
  "5. Prompts to run",
  "6. Still to verify",
];
export const COLUMNS = ["Done?", "Step", "Time", "Exactly what to do", "Done when"];
export const STATES = /** @type {const} */ (["To do", "In review", "Done"]);

const QUEST = /^### (Quest \d+|Example openers)/;
const ANSWER = /^\*\*Your answer\.\*\*/;
const EMPTY_BOX = /^(Example \d+: )?write here\.$/i;
const ZONE = /^\*\*Paste zone: Prompt ([A-Z]) output \(JSON\)\*\*/;
const EMPTY_ZONE = "Paste here.";
const FENCE = /^(`{3,}|~{3,})/;
// What closes a box: its "Next" link, a heading or a rule.
const END = /^(\*\*Next:\*\*|#{1,6} |---+\s*$)/;

/**
 * @typedef {{ name: string, state: string }} Step
 * @typedef {{ name: string, filled: boolean }} Quest
 * @typedef {{ prompt: string, state: "empty" | "filled" | "invalid", json?: unknown, error?: string }} Zone
 * @typedef {{ steps: Step[], quests: Quest[], zones: Zone[], layout: string[] }} Workbook
 */

/** @type {Record<string, string>} */
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/**
 * Undoes the export's escaping in one pass. `\"` stays: it belongs to the JSON.
 * @param {string} text
 */
const unescape = (text) =>
  text.replace(
    /\\([!#-/:-@[-`{-~])|&#(\d+);|&#x([\da-f]+);|&(amp|lt|gt|quot|apos|nbsp);/gi,
    (_, mark, decimal, hex, name) =>
      mark ??
      (name
        ? ENTITIES[name.toLowerCase()]
        : String.fromCodePoint(decimal ? Number(decimal) : parseInt(hex, 16))),
  );

/** @param {string} row */
const cells = (row) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

/**
 * The lines of text in the box under a label, quoted, in a code block or plain.
 * @param {string[]} lines @param {number} label
 */
function box(lines, label) {
  const content = [];
  let fence = "";
  for (const line of lines.slice(label + 1)) {
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence)) fence = "";
      else content.push(line);
    } else if (mark) fence = mark;
    else if (END.test(line)) break;
    else content.push(unescape(line.replace(/^> ?/, "")));
  }
  return content.map((line) => line.trim()).filter(Boolean);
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
  const found = { steps: [], quests: [], zones: [], layout: [] };
  /** @type {string[]} */
  const headings = [];
  let quest = "";
  let table = false;
  let columns = false;
  let fence = "";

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
    if (line.startsWith("## ")) headings.push(line.slice(3).trim());
    if (/^#{1,3} /.test(line)) quest = QUEST.exec(line)?.[1] ?? "";

    if (!line.startsWith("|")) table = false;
    else if (table) {
      const [state, name] = cells(line);
      if (!/^:?-+:?$/.test(state)) {
        found.steps.push({ name, state });
        if (!STATES.some((known) => known === state)) {
          found.layout.push(`"${name}" is "${state}", not ${STATES.join(", ")}`);
        }
      }
    } else if (cells(line).join("|") === COLUMNS.join("|")) table = columns = true;

    if (quest && ANSWER.test(line)) {
      const answer = box(lines, at);
      const filled = answer.length > 0 && !answer.some((part) => EMPTY_BOX.test(part));
      found.quests.push({ name: quest, filled });
    }
    const prompt = ZONE.exec(line)?.[1];
    if (prompt) found.zones.push(zone(prompt, box(lines, at)));
  });

  const missing = SECTIONS.filter((section) => !headings.includes(section));
  found.layout.push(...missing.map((section) => `no "## ${section}" heading`));
  const known = headings.filter((heading) => SECTIONS.includes(heading));
  if (!missing.length && known.join() !== SECTIONS.join()) {
    found.layout.push("the sections are repeated or out of order");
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
