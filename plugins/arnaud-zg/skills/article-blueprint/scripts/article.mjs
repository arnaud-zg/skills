// Every number of the scoreboard, from the two saved files and nothing else: no clock, no network.
// The same files always give the same numbers. A value that cannot be read stops everything, by the
// name of its line: an old number is worse than none.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { authorship, reviewList, wordsTo } from "./authorship.mjs";
import { countWords, minutes, verdict } from "./length.mjs";
import { levelLine, play } from "./levels.mjs";
import { publishRules } from "./publish.mjs";
import {
  countsFor,
  isDone,
  parseWorkbook,
  RELEASES,
  score,
  STATES,
  unescape,
} from "./workbook.mjs";

/** Editorial defaults, which the person changes on the blueprint's Human-checked line. */
export const SHARE = { ready: 60, great: 70 };

/** The message names the missing line. */
export class Unreadable extends Error {}

/** @param {string} text */
function share(text) {
  const line = text.split(/\r?\n/).find((one) => /^[-*] \*\*Human-checked:\*\*/.test(one));
  if (line === undefined) return SHARE;
  const found = /ready from (\d+)\s*%.*great from (\d+)\s*%/i.exec(unescape(line));
  const [ready, great] = [Number(found?.[1]), Number(found?.[2])];
  if (!(ready > 0 && ready <= great && great <= 100)) {
    throw new Unreadable(
      'the blueprint\'s line "**Human-checked:** ready from 60%, great from 70%" cannot be read',
    );
  }
  return { ready, great };
}

/** @param {import("./workbook.mjs").Workbook} workbook */
function checkGrades({ quests }) {
  const exam = quests.some(({ grade, review }) => grade !== undefined || review !== undefined);
  const missing = quests.filter(({ grade }) => grade === undefined).map(({ name }) => name);
  if (exam && missing.length) {
    throw new Unreadable(`no line "**Your grade: <n>/10" above the box of ${missing.join(", ")}`);
  }
}

/**
 * @param {string} text The workbook's markdown. @param {string} [article] The draft's markdown.
 * @param {string} [folder] Where the articles repo is, to find maturity-score.
 */
export async function articleNumbers(text, article, folder = ".") {
  const workbook = parseWorkbook(text);
  const { steps, quests, length } = workbook;
  if (!steps.length) throw new Unreadable('no game plan: its table starts with "| Done? | Step |"');
  for (const { name, state } of steps) {
    if (![...STATES, ...RELEASES].some((known) => known === state)) {
      throw new Unreadable(`the Done? cell of "${name}" is "${state}"`);
    }
  }
  if (!length) {
    throw new Unreadable('no length on the blueprint\'s line "**Length:** 3,000-4,000 words"');
  }
  checkGrades(workbook);
  const wrong = workbook.layout.find((problem) => problem.startsWith("the review of"));
  if (wrong) throw new Unreadable(wrong);
  if (
    article === undefined &&
    steps.some((step) => /full draft/i.test(step.name) && isDone(step))
  ) {
    throw new Unreadable("no article.md, but the full draft is done: save the Draft tab first");
  }
  const levels = share(text);
  const { counted, passages, refused, unknown, problems } = authorship(
    article ?? "",
    text,
    workbook.texts,
  );
  if (problems.length) throw new Unreadable(problems[0]);

  const now = score(workbook);
  const words = countWords(article ?? "");
  const left = steps.filter((step) => !isDone(step));
  const weakest = quests.reduce(
    (/** @type {import("./workbook.mjs").Quest | undefined} */ low, quest) =>
      !low || countsFor(quest) < countsFor(low) ? quest : low,
    undefined,
  );
  const toReady = wordsTo(counted, levels.ready);
  const toGreat = wordsTo(counted, levels.great);
  const { standing, by } = await play(
    {
      grade: now.grade,
      weakest: weakest?.name,
      words,
      length,
      percent: counted.percent,
      toReady,
      toGreat,
      share: levels,
      left: left.length,
      nextStep: left[0]?.name,
    },
    folder,
  );
  const publish = publishRules({
    workbook,
    text,
    article,
    percent: counted.percent,
    ready: levels.ready,
    toReady,
    refused,
  });
  const list = reviewList(counted, passages, levels.great).map(
    ({ text: passage, state, words: size, why }) => ({ passage, state, words: size, why }),
  );
  const forReady = reviewList(counted, passages, levels.ready).length;
  const release = steps.find(({ live }) => live !== undefined);
  const warnings = [
    ...workbook.layout.map((problem) => `layout: ${problem}`),
    ...unknown.map((one) => `in the draft, but not in the workbook: "${one}"`),
  ];
  if (release?.state === "Ready" && !publish.ready && !publish.decision && !release.live) {
    warnings.push(`"${release.name}" says Ready, but ${publish.missing.length} rules are not met`);
  }
  return {
    numbers: {
      grade: { value: now.grade, pending: now.pending, passing: now.passing, boxes: now.boxes },
      progress: {
        percent: Math.round((now.done / now.steps) * 100),
        done: now.done,
        steps: now.steps,
      },
      words: { value: words, ...length, verdict: verdict(words, length).words },
      minutes: {
        value: minutes(words),
        ok: minutes(length.ok),
        great: minutes(length.great),
        most: length.most && minutes(length.most),
        verdict: verdict(words, length).minutes,
      },
      humanChecked: { ...counted, ready: levels.ready, great: levels.great, toReady, toGreat },
    },
    level: { ...standing, line: levelLine(standing) },
    publish,
    review: {
      toReady: list.slice(0, forReady),
      toGreat: list.slice(forReady),
      changedAfterOk: passages.filter(({ state }) => state === "changed").map((one) => one.text),
      noDropdown: passages.filter(({ dropdown }) => !dropdown).map((one) => one.text),
      stamp: passages
        .filter(({ code }) => code)
        .map((one) => ({ passage: one.text, code: one.code })),
    },
    warnings,
    by,
  };
}

/** @typedef {Awaited<ReturnType<typeof articleNumbers>>} ArticleNumbers */

/** The numbers of an article's folder. @param {string} folder */
export async function readArticle(folder) {
  /** @param {string} name */
  const read = (name) =>
    existsSync(join(folder, name)) ? readFileSync(join(folder, name), "utf8") : undefined;
  const workbook = read("workbook.md");
  if (workbook === undefined) {
    throw new Unreadable(`no workbook.md in ${folder}: save the workbook tab first`);
  }
  return articleNumbers(workbook, read("article.md"), folder);
}

/**
 * Runs a script's work on the folder it is given. Exit 2 when a value cannot be read.
 * @param {(article: ArticleNumbers) => string} print
 */
export async function run(print) {
  const folder = process.argv[2];
  try {
    if (!folder || process.argv.length > 3) {
      throw new Unreadable("usage: node <script> <article folder>, with no other value");
    }
    process.stdout.write(print(await readArticle(folder)));
  } catch (error) {
    if (!(error instanceof Unreadable)) throw error;
    console.error(`✗ ${error.message}`);
    process.exitCode = 2;
  }
}
