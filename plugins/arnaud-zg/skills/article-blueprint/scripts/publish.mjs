// Whether the article is ready to publish, rule by rule. A script can check most of them. Whether
// each number has a source, and each example picture is its repo's current one, takes reading: Claude
// or the person does that and writes `Checked` in workbook section 6, and the script reads it.
import { blocks, excerpt } from "./authorship.mjs";
import { minutes, readable, shown, withoutCode } from "./length.mjs";
import { countsFor, PASS_MARK, section, unescape } from "./workbook.mjs";

/** The lines of section 6 that someone answers, as in template.md. */
export const CHECKS = /** @type {const} */ ({
  sources: "Numbers have a source or say estimate",
  pictures: "Example pictures match their repos",
});
const DECISION = "Publish anyway";

const PLACEHOLDER = /(?<!!)\[(?:Image|Cover|Picture|Credit)\b[^\]]*\](?!\()/gi;
const WAITING = /not made yet|not written yet|waiting for a picture|\bto sign\b/gi;
const CLOSED = /^[-*+]\s+(?:\[x\]|\**Checked:|~~|Nothing\b)|^Nothing\b/i;

/**
 * @typedef {{ rule: string, met: boolean, by: "script" | "Claude or the person", fix: string, effort: number }} Rule
 * `effort` is a rough number of minutes, only used to put the shortest fix first.
 */

/** @param {number} count @param {string} one */
const many = (count, one) => `${count} ${one}${count === 1 ? "" : "s"}`;

/**
 * @param {{ workbook: import("./workbook.mjs").Workbook, text: string, article?: string, percent: number, ready: number, toReady: number, topics: number, check: string[], refused: string[] }} input
 */
export function publishRules({
  workbook,
  text,
  article,
  percent,
  ready,
  toReady,
  topics,
  check,
  refused,
}) {
  const weak = workbook.quests.filter(
    (quest) => (quest.review ?? "OK") !== "OK" || countsFor(quest) < PASS_MARK,
  );
  const readAloud = workbook.steps.find(({ name }) => /read aloud/i.test(name));
  const placeholders = [
    ...(unescape(withoutCode(article ?? "")).match(PLACEHOLDER) ?? []),
    ...(unescape(section(text, "Visuals") ?? "").match(WAITING) ?? []),
  ];
  const verify = blocks(readable(section(text, "Still to verify") ?? ""), { items: true }).map(
    (block) => unescape(block.text),
  );
  /** @param {string} label */
  const answer = (label) =>
    verify
      .find((line) => line.replace(/^[-*+] /, "").startsWith(`**${label}:**`))
      ?.split(":**")[1]
      .trim();
  const labels = [...Object.values(CHECKS), DECISION];
  const open = verify.filter(
    (line) =>
      /[\p{L}\p{N}]/u.test(line) &&
      !CLOSED.test(line) &&
      !labels.some((label) => line.replace(/^[-*+] /, "").startsWith(`**${label}:**`)),
  );
  /** @param {string} rule @param {boolean} met @param {number} effort @param {string} fix @returns {Rule} */
  const script = (rule, met, effort, fix) => ({ rule, met, by: "script", fix, effort });
  /** @param {string} rule @param {number} effort @returns {Rule} */
  const read = (rule, effort) => ({
    rule,
    met: /^Checked\b/.test(answer(rule) ?? ""),
    by: "Claude or the person",
    fix: `check them, then write Checked beside "${rule}" in section 6`,
    effort,
  });

  /** @type {Rule[]} */
  const rules = [
    script(
      "Every quest box is accepted at 8 or more",
      workbook.quests.length > 0 && !weak.length,
      weak.length * 3,
      weak.length ? `finish ${weak.map(({ name }) => name).join(", ")}` : "add the quest boxes",
    ),
    script(
      `At least ${ready}% is from the person`,
      article !== undefined && percent >= ready,
      1 + topics * 3,
      article === undefined
        ? "write the draft"
        : `answer ${many(topics, "question")}, to say ${shown(toReady)} more words your way`,
    ),
    script(
      "Claude's claims are reviewed",
      article !== undefined && !check.length,
      1 + check.length,
      article === undefined ? "write the draft" : `go through ${many(check.length, "claim")}`,
    ),
    script(
      "No passage is Not OK",
      !refused.length,
      refused.length * 2,
      `fix ${refused.map((one) => `"${one}"`).join(", ")}`,
    ),
    script(
      "Read aloud is done",
      readAloud?.state === "Done",
      minutes(workbook.length?.great ?? 0),
      "read the draft aloud",
    ),
    script(
      "No placeholder is left",
      !placeholders.length,
      placeholders.length * 5,
      `replace ${many(placeholders.length, "placeholder")}: ${[...new Set(placeholders)].join(", ")}`,
    ),
    script(
      "Nothing is left to verify",
      !open.length,
      open.length * 4,
      `close ${many(open.length, "line")} of section 6: ${open.map((one) => `"${excerpt(one.replace(/^[-*+] /, ""))}"`).join(", ")}`,
    ),
    read(CHECKS.sources, 5),
    read(CHECKS.pictures, 3),
  ];
  const decision = answer(DECISION);
  return {
    ready: rules.every(({ met }) => met),
    // Their own choice to publish with rules unmet. It never changes `ready`.
    decision: decision && !/^no\b/i.test(decision) ? decision : undefined,
    rules: rules.map(({ rule, met, by }) => ({ rule, met, by })),
    missing: rules
      .filter(({ met }) => !met)
      .sort((one, other) => one.effort - other.effort)
      .map(({ rule, by, fix }) => ({ rule, by, fix })),
  };
}
