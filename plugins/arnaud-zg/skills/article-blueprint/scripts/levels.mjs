// The article's level, by the model of the npm package maturity-score: a level is reached when its
// quests and all quests of the levels below are met, XP counts the quests met towards the next
// level, and the next quest is the first one not met.
//
// `game` is a maturity-score game. An installed skill has no node_modules, so `standing` applies the
// same rule without the package; levels.integration.test.ts holds the two to the same answers.
// When the articles repo has that version of the package, the package itself plays.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { minutes, shown } from "./length.mjs";
import { PASS_MARK } from "./workbook.mjs";

export const PACKAGE_VERSION = "0.2.0";

/**
 * @typedef {{ met: boolean, evidence: string }} Answer
 * @typedef {{ check: () => Promise<Answer> }} Quest
 * @typedef {{ name: string, icon: string, quests?: Record<string, Quest> }} Level
 * @typedef {{ grade?: number, weakest?: string, words: number, length: import("./length.mjs").Length, percent: number, toReady: number, toGreat: number, share: { ready: number, great: number }, left: number, nextStep?: string }} Facts
 * @typedef {{ level: number, name: string, icon: string, xp: number, of: number, next?: { quest: string, evidence: string } }} Standing
 */

/** @param {boolean} met @param {string} yes @param {string} no @returns {Quest} */
const quest = (met, yes, no) => ({ check: async () => ({ met, evidence: met ? yes : no }) });

/** The levels and what each one asks. @param {Facts} facts */
export function game(facts) {
  const { grade, words, length, percent, share } = facts;
  const time = minutes(words);
  const most = length.most ?? Infinity;
  const range = length.most ? `${shown(length.great)}-${shown(length.most)}` : shown(length.great);
  const inRange =
    words > most
      ? `cut ${shown(words - most)} words`
      : `${shown(length.great - words)} words under ${range}: add only what helps the reader`;
  /** @param {number} left */
  const check = (left) => `check or rewrite ${shown(left)} AI words your way`;
  /** @type {[Level, ...Level[]]} */
  const levels = [
    { name: "Draft", icon: "🥚" },
    {
      name: "Good enough",
      icon: "🐣",
      quests: {
        "Quest grade": quest(
          grade !== undefined && grade >= PASS_MARK,
          `${grade}/10`,
          grade === undefined
            ? "grade the quests"
            : `raise ${facts.weakest}: ${grade}/10 on average`,
        ),
        Words: quest(
          words >= length.ok,
          `${shown(words)} words`,
          `${shown(length.ok - words)} more words`,
        ),
        "Reading time": quest(
          time >= minutes(length.ok),
          `${time} min`,
          `${minutes(length.ok) - time} more min to read`,
        ),
        "Human-checked": quest(
          percent >= share.ready,
          `${percent}% checked`,
          words ? check(facts.toReady) : "write the draft",
        ),
      },
    },
    {
      name: "Great",
      icon: "🦅",
      quests: {
        "Planned length": quest(
          words >= length.great && words <= most,
          `${shown(words)} words`,
          inRange,
        ),
        "Planned reading time": quest(
          time >= minutes(length.great) && time <= minutes(most),
          `${time} min`,
          time < minutes(length.great)
            ? `${minutes(length.great) - time} min under the plan`
            : `${time - minutes(most)} min over the plan`,
        ),
        [`Human-checked ${share.great}%`]: quest(
          percent >= share.great,
          `${percent}% checked`,
          words ? check(facts.toGreat) : "write the draft",
        ),
      },
    },
    {
      name: "Published",
      icon: "🏆",
      quests: {
        "All steps done": quest(
          facts.left === 0,
          "all done",
          `${facts.left} to go, next: ${facts.nextStep}`,
        ),
      },
    },
  ];
  return { subjects: async () => [{ id: "article", names: ["article"] }], levels };
}

/** The same rule as the package's. @param {ReturnType<typeof game>} played @returns {Promise<Standing>} */
export async function standing({ levels }) {
  const answers = await Promise.all(
    levels.map(async ({ quests = {} }) =>
      Promise.all(
        Object.entries(quests).map(async ([name, { check }]) => ({ name, ...(await check()) })),
      ),
    ),
  );
  const missed = answers.findIndex((quests) => quests.some(({ met }) => !met));
  const level = missed < 0 ? levels.length - 1 : missed - 1;
  const ahead = answers[level + 1] ?? [];
  const next = ahead.find(({ met }) => !met);
  return {
    level,
    name: levels[level].name,
    icon: levels[level].icon,
    xp: ahead.filter(({ met }) => met).length,
    of: ahead.length,
    ...(next && { next: { quest: next.name, evidence: next.evidence } }),
  };
}

/** The package's entry, when the folder's project has the version this skill knows. @param {string} folder */
function installed(folder) {
  try {
    const project = createRequire(join(folder, "article.js"));
    const { version } = project("maturity-score/package.json");
    return version === PACKAGE_VERSION ? project.resolve("maturity-score") : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The level, played by the package when it is there. It writes a save file beside its config, so it
 * plays in a temporary folder, on a fixed date: the same files always give the same level.
 * @param {Facts} facts @param {string} folder
 * @returns {Promise<{ standing: Standing, by: string }>}
 */
export async function play(facts, folder) {
  const entry = installed(folder);
  if (!entry) return { standing: await standing(game(facts)), by: "the built-in rule" };
  const { playIn } = await import(pathToFileURL(entry).href);
  const cwd = mkdtempSync(join(tmpdir(), "article-level-"));
  try {
    writeFileSync(
      join(cwd, "maturity-score.config.mjs"),
      `import { game } from ${JSON.stringify(import.meta.url)};\nexport default game(${JSON.stringify(facts)});\n`,
    );
    const board = await playIn(cwd, { now: new Date(0) });
    const { level, reached, xp, of, next } = board.rows[0].standing;
    const { name, icon } = reached;
    return {
      standing: { level, name, icon, xp, of, ...(next && { next }) },
      by: `maturity-score ${PACKAGE_VERSION}`,
    };
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

/** Such as `🥚 Draft ▰▰▰▱ 3/4 · next: Human-checked`. @param {Standing} standing */
export const levelLine = ({ name, icon, xp, of, next }) =>
  of
    ? `${icon} ${name} ${"▰".repeat(xp)}${"▱".repeat(of - xp)} ${xp}/${of} · next: ${next?.quest}`
    : `${icon} ${name} · top level`;
