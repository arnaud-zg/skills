// Every number of the scoreboard, from the two saved files and nothing else: no clock, no network.
// The same files always give the same numbers. A value that cannot be read stops everything, by the
// name of its line: an old number is worse than none.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { authorship, talk, toReview, wordsTo } from "./authorship.mjs";
import { countWords, minutes, verdict, withoutCode } from "./length.mjs";
import { levelLine, play } from "./levels.mjs";
import { nextStep, standing as whereItIs } from "./next.mjs";
import { publishRules } from "./publish.mjs";
import {
  countsFor,
  isDone,
  isExtra,
  parseWorkbook,
  RELEASES,
  score,
  STATES,
  unescape,
  withoutBar,
} from "./workbook.mjs";

/** Editorial defaults, which the person changes on the blueprint's "From you" line. */
export const SHARE = { ready: 60, great: 70 };

/** The message names the missing line. */
export class Unreadable extends Error {}

/** @param {string} text */
function share(text) {
  const line = text
    .split(/\r?\n/)
    .find((one) => /^[-*] \*\*(?:From you|Human-checked):\*\*/.test(one));
  if (line === undefined) return SHARE;
  const found = /ready from (\d+)\s*%.*great from (\d+)\s*%/i.exec(unescape(line));
  const [ready, great] = [Number(found?.[1]), Number(found?.[2])];
  if (!(ready > 0 && ready <= great && great <= 100)) {
    throw new Unreadable(
      'the blueprint\'s line "**From you:** ready from 60%, great from 70%" cannot be read',
    );
  }
  return { ready, great };
}

/** @param {import("./workbook.mjs").Workbook} workbook */
function checkGrades({ quests }) {
  // Each chapter has its own exam: a later one is not graded yet.
  const graded = new Set(
    quests
      .filter(({ grade, review }) => grade !== undefined || review !== undefined)
      .map(({ chapter }) => chapter),
  );
  const missing = quests
    .filter(({ grade, chapter }) => grade === undefined && graded.has(chapter))
    .map(({ name }) => name);
  if (missing.length) {
    throw new Unreadable(`no line "**Your grade: <n>/10" above the box of ${missing.join(", ")}`);
  }
}

/**
 * @param {string} text The workbook's markdown. @param {string} [article] The draft's markdown.
 * @param {string} [folder] Where the articles repo is, to find maturity-score.
 */
export async function articleNumbers(text, article, folder = ".") {
  article = article && withoutBar(article);
  const workbook = parseWorkbook(text);
  const { steps, quests, length } = workbook;
  const lost = workbook.chapters?.missing ?? [];
  if (lost.length) {
    throw new Unreadable(`no chapter ${lost.join(", ")} in workbook.md: save every chapter tab`);
  }
  if (workbook.chapters && !workbook.chapters.material) {
    throw new Unreadable('no "📦 Material for Claude" in workbook.md: save that tab too');
  }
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
  const { counted, passages, settled, refused, unknown, stretched, problems } = authorship(
    article ?? "",
    text,
    workbook.texts,
    workbook.answers,
  );
  if (problems.length) throw new Unreadable(problems[0]);
  // What the share becomes if they pick OK everywhere: say it before they review.
  const ifAllOk = authorship(article ?? "", text, workbook.texts, workbook.answers, true).counted
    .percent;

  const now = score(workbook);
  const words = countWords(article ?? "");
  const left = steps.filter((step) => !isDone(step) && !isExtra(step));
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
  const review = toReview(passages, settled);
  const target = toReady ? levels.ready : levels.great;
  const topics = talk(counted, passages, target);
  const publish = publishRules({
    workbook,
    text,
    article,
    percent: counted.percent,
    ready: levels.ready,
    toReady,
    topics: toReady ? topics.topics.length : 0,
    check: review.check.map(({ passage }) => passage),
    refused,
  });
  const release = steps.find(({ live }) => live !== undefined);
  const warnings = [
    ...workbook.layout.map((problem) => `layout: ${problem}`),
    ...stretched.map((one) => `longer than what they said: "${one}"`),
    ...unknown.map((one) => `in the draft, but not in the workbook: "${one}"`),
  ];
  if (release?.state === "Ready" && !publish.ready && !publish.decision && !release.live) {
    warnings.push(`"${release.name}" says Ready, but ${publish.missing.length} rules are not met`);
  }
  const changedAfterOk = passages.filter(({ state }) => state === "changed").map((one) => one.text);
  const stamp = passages
    .filter(({ code }) => code)
    .map((one) => ({ passage: one.text, code: one.code }));
  const percent = Math.round((now.done / now.steps) * 100);
  return {
    at: whereItIs(workbook, percent),
    next: nextStep({
      workbook,
      words,
      belowReady: counted.percent < levels.ready,
      publish,
      talk: topics,
      check: review.check,
      stamp,
      changedAfterOk,
      refused,
      unknown,
      pictures: withoutCode(article ?? "").match(/!\[[^\]]*\]\(/g)?.length ?? 0,
      unapproved: passages.filter(({ state, kind }) => state !== "OK" && kind !== "code").length,
    }),
    numbers: {
      grade: { value: now.grade, pending: now.pending, passing: now.passing, boxes: now.boxes },
      progress: {
        percent,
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
      fromYou: {
        ...counted,
        ifAllOk,
        ready: levels.ready,
        great: levels.great,
        toReady,
        toGreat,
        goOn: publish.goOn !== undefined || Boolean(release && isDone(release)),
      },
    },
    level: { ...standing, line: levelLine(standing) },
    publish,
    talk: topics,
    review: {
      ...review,
      changedAfterOk,
      stamp,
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
 * @param {(message: string) => string} [otherwise] What to print then; nothing when left out.
 * @param {string[]} [args]
 */
export async function run(print, otherwise = () => "", args = process.argv.slice(2)) {
  const [folder] = args;
  try {
    if (!folder || args.length > 1) {
      throw new Unreadable("usage: node <script> <article folder>, with no other value");
    }
    process.stdout.write(print(await readArticle(folder)));
  } catch (error) {
    if (!(error instanceof Unreadable)) throw error;
    process.stdout.write(otherwise(error.message));
    console.error(`✗ ${error.message}`);
    process.exitCode = 2;
  }
}
