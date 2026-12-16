// An invented article for the tests, about night trains: 100 words, of which the person says as
// many as a test asks for.
import { codeOf } from "./authorship.mjs";

/** @param {number} count @param {string} word */
const pad = (count, word) =>
  Array.from({ length: count }, (_, at) => `${word}${at}`.replace(/\d/g, (n) => "abcdefghij"[+n]));

export const TYPED = "I missed the last train and slept on a cold bench";
/** 20 words: 11 the person typed, 9 of Claude's. */
export const ACCEPTED = `${TYPED}, because nobody had told me that the timetable changed.`;

/**
 * `said` is how many of the 80 words outside the quest are an answer the person kept.
 * @typedef {{ said?: number, words?: string, review?: string, steps?: string[], grade?: string, correction?: string, length?: string, verify?: string[], blueprint?: string, visuals?: string, extra?: string }} Options
 */

const CHECKED = [
  "- **Numbers have a source or say estimate:** Checked",
  "- **Example pictures match their repos:** Checked",
  "- **Whole article read for its shape:** Checked",
];
const NAMES = ["7. Full draft", "8. Read aloud", "9. Save and publish", "10. Lessons"];

/** @param {Options} [options] */
export function sample({
  said = 40,
  words,
  review = "OK",
  steps = ["Done", "Done", "Not ready"],
  grade = "**Your grade: 5/10 (pass is 8/10).** Too long.",
  correction = "OK · 9/10 if accepted",
  length = "- **Length:** 60-120 words",
  verify = CHECKED,
  blueprint = "",
  visuals = "- **The loop:** a ring",
  extra = "",
} = {}) {
  const first = `${pad(said, "kept").join(" ")}.`;
  const second = `${pad(80 - said, "open").join(" ")}.`;
  const workbook = `# Trains

## 0. Game plan

| Done? | Step | Time | Exactly what to do | Done when |
| --- | --- | --- | --- | --- |
${steps.map((state, at) => `| ${state} | ${NAMES[at]} | 5 min | Go. | The post is live. |`).join("\n")}

## 1. Article blueprint

${length}
${blueprint}

## 2. What you said, section by section

## 3. Writing quests

### Quest 1: the bench (5 min)

**Your answer.** Pass bar: one real moment.

${grade}

> ${TYPED}

**Corrected by Claude:** ${correction}

> ${ACCEPTED}

**Next:** say to Claude: \`Grade my workbook\`

## 4. Visuals

${visuals}

## 5. Prompts to run

## 6. Still to verify

${verify.join("\n")}

## 7. Linking text

[Quest 1]

${first}

${words ?? `**Your words:** ${first}`}

**Review:** ${review}

${second}

**Review:** To review
${extra}

## 8. Feedback
`;
  const article = `${ACCEPTED}\n\n${first}\n\n${second}\n`;
  return { workbook, article, first, second, code: codeOf(first) };
}
