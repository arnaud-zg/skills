// The one next step of an article, from its numbers: never an opinion. numbers.mjs prints it as
// `next`, and snapshot.mjs as its last line. The first case that holds wins, in the order of
// next-step.md, and the last one always holds, so there is always a next step.
import { PLACEHOLDERS, TO_VERIFY, weakBoxes } from "./publish.mjs";
import { isDone, isExtra } from "./workbook.mjs";

/**
 * @typedef {{ who: "person" | "Claude" | "nobody", action: string, where?: string, reply?: string, time?: string, see?: string, rule?: string }} Next
 * `rule` names the rule that found it, in `next-step.md`.
 * `reply` is what the person writes back, in backticks when it is word for word. "nobody": all done.
 */

const LINKING = 'the "Linking text" section';
const MAP = '"Section map", in the "Article blueprint" section';
const PLAN = 'the game plan: the "Material for Claude" tab, or the top of an older workbook';
const CHAPTERS = "the table of chapters, in the Workbook tab";
const DONE = "`Chapter done`";
// What these steps need is in the rest of the order, not in boxes.
const LATE = /full draft|read aloud|save and publish|create the draft/i;
const DRAFT = "the Draft tab";
const CHAT = "here, in the conversation";

/** @param {string} action @param {string} where @param {string} reply @returns {Next} */
const person = (action, where, reply) => ({ who: "person", action, where, reply });
/** @param {string} action @param {string} where @returns {Next} */
const claude = (action, where) => ({ who: "Claude", action, where });
/** @param {string} step */
const addRow = (step) => claude(`Add the template's "${step}" row, which is missing`, PLAN);
/** @param {string} name */
const box = (name) => `the box of "${name}"`;

/** Such as "Chapter 3 of 6, 45% done". @param {import("./workbook.mjs").Workbook} workbook @param {number} percent */
export function standing({ chapters }, percent) {
  const done = `${percent}% done`;
  if (!chapters) return done;
  const { open, of } = chapters;
  return open > of ? `All ${of} chapters are closed, ${done}` : `Chapter ${open} of ${of}, ${done}`;
}

/** When the numbers cannot be read: the message names the line. @param {string} message */
export const repair = (message) =>
  claude(`Fix this, then save and run the script again: ${message}`, "the Claude Doc");

/** The next step as one line. @param {Next} next */
export const nextLine = ({ who, action, where, time, see, reply }) =>
  [
    `Next step: ${who === "person" ? "you" : who}: ${action}`,
    ...(where ? [`where: ${where}`] : []),
    ...(time ? [`time: ${time}`] : []),
    ...(see ? [`then you see: ${see}`] : []),
    ...(reply ? [`write back: ${reply}`] : []),
  ].join(" · ");

/** Something they picked Not OK for. @param {{ note?: string }} one @param {string} where */
const rebuild = ({ note }, where) =>
  note
    ? claude(`Write it again from their note, "${note}", then set it back to To review`, where)
    : person("Say what is wrong with it", where, "what you would change");

/**
 * What the quest boxes still need. @param {import("./workbook.mjs").Workbook} workbook
 * @param {boolean} draft @returns {Next | undefined}
 */
function boxes({ quests, zones, answers, chapters }, draft) {
  /** @param {string} words */
  const reply = (words) => (chapters ? DONE : words);
  if (!quests.length) return claude("Add the quest boxes", 'the "Writing quests" section');
  // One chapter at a time: a later one is not open yet.
  const { open = Infinity } = chapters ?? {};
  const weak = weakBoxes(quests).filter(({ chapter = 0 }) => chapter <= open);
  const empty = weak.filter(({ filled }) => !filled);
  if (empty.length) {
    const rest =
      empty.length > 1 ? `, then the ${empty.length - 1} after it by the Next links` : "";
    return person(`Write your answer${rest}`, box(empty[0].name), reply("`Grade my workbook`"));
  }
  // Once there is a draft, a prompt nobody ran was left out on purpose.
  const zone = draft
    ? undefined
    : zones.find(({ state, chapter = 0 }) => state !== "filled" && chapter <= open);
  if (zone) {
    const where = `"Paste zone: Prompt ${zone.prompt} output (JSON)"`;
    return person(`Paste the JSON output of Prompt ${zone.prompt}`, where, reply("`Pasted`"));
  }
  if (weak.some(({ grade, review }) => grade === undefined && review === undefined)) {
    return claude("Grade every box, and write its correction", 'the "Writing quests" section');
  }
  const refused = weak.find(({ review }) => review === "Not OK");
  if (refused?.note) {
    return claude(`Rebuild the correction from their note, "${refused.note}"`, box(refused.name));
  }
  if (refused) {
    return person(
      "Say what is wrong with the correction",
      box(refused.name),
      "what you would change",
    );
  }
  const waiting = weak.filter(({ review }) => review === "To review");
  if (waiting.length) {
    const rest = waiting.length > 1 ? `, then under the ${waiting.length - 1} after it` : "";
    return person(
      `Pick OK or Not OK under the correction${rest}`,
      box(waiting[0].name),
      reply("`Reviewed`"),
    );
  }
  if (weak.length) return claude("Write a correction that reaches 8/10", box(weak[0].name));
  const asked = answers.filter(({ chapter = 0 }) => chapter <= open);
  const wrong = asked.find(({ review }) => review === "Not OK");
  if (wrong) return rebuild(wrong, `the answer under "${wrong.name}"`);
  const unread = asked.filter(({ review }) => review === "To review");
  if (unread.length) {
    return person(
      `Pick OK or Not OK under each answer, ${unread.length} left`,
      `"${unread[0].name}"`,
      DONE,
    );
  }
  return undefined;
}

/**
 * @typedef {{ workbook: import("./workbook.mjs").Workbook, words: number, pictures: number, belowReady: boolean, publish: ReturnType<typeof import("./publish.mjs").publishRules>, talk: ReturnType<typeof import("./authorship.mjs").talk>, check: { passage: string, why?: string }[], stamp: unknown[], changedAfterOk: string[], refused: string[], unknown: string[], unapproved: number }} Article
 */

/** What the rules share. @param {Article} article */
function context(article) {
  const { steps, chapters, rows } = article.workbook;
  return {
    ...article,
    steps,
    chapters,
    rows,
    draft: article.words > 0,
    release: steps.find(({ live }) => live !== undefined),
    inOpen: chapters ? steps.filter((one) => one.chapter === chapters.open && !isExtra(one)) : [],
    /** @param {RegExp} name */
    step: (name) => steps.find((one) => name.test(one.name)),
    /** @param {RegExp} name */
    left: (name) => steps.find((one) => name.test(one.name) && !isDone(one)),
    /** @param {string} rule */
    missing: (rule) => article.publish.missing.find((one) => one.rule === rule),
  };
}

/** @typedef {ReturnType<typeof context>} Context */

/** @param {Context} context */
function close({ chapters, steps }) {
  const at = chapters?.open ?? 0;
  const last = !steps.some(({ chapter = 0 }) => chapter > at);
  const then = last ? "" : `, and open chapter ${at + 1}`;
  return claude(`Set the steps of chapter ${at} to Done, close it${then}`, CHAPTERS);
}

/** @param {Context} context */
const released = ({ release }) => release && isDone(release);

/**
 * The order: the first rule that finds something wins. `next-step.md` has the same names in the same
 * order, for a chat with no terminal, and next-step.integration.test.ts holds the two together.
 * @type {[string, (context: Context) => Next | false | undefined][]}
 */
const RULES = [
  [
    "one-chapter",
    ({ chapters }) =>
      chapters?.wrong &&
      claude(
        `Set chapter ${chapters.wrong.chapter} to "${chapters.wrong.status}": only one chapter is open`,
        CHAPTERS,
      ),
  ],
  ["close-last", (all) => released(all) && all.inOpen.length > 0 && close(all)],
  [
    "lessons",
    (all) =>
      released(all) &&
      all.release?.live === true &&
      all.left(/lessons/i) &&
      person("Answer Claude's question about how this article went", CHAT, "your answer"),
  ],
  [
    "finished",
    (all) =>
      released(all) && {
        who: "nobody",
        action: all.release?.live
          ? "Everything is done: the post is live"
          : "Everything is done: the draft is on your platform. Its public link can come later",
      },
  ],
  ["publish-anyway", (all) => all.draft && all.publish.decision !== undefined && publishing(all)],
  // Claude's own records, before any other change.
  [
    "codes",
    ({ stamp }) =>
      stamp.length > 0 && claude("Write the code of each OK: `approve.mjs --stamp`", LINKING),
  ],
  [
    "edited-after-ok",
    ({ changedAfterOk: [one] }) =>
      one !== undefined &&
      claude(`Set the review of "${one}" to To review, and remove its code`, LINKING),
  ],
  [
    "setup",
    ({ draft, left }) => {
      const setup = !draft && left(/pre-?flight|first snapshot/i);
      return setup && claude(`Do "${setup.name}", then set it to Done`, PLAN);
    },
  ],
  [
    "start-prompts",
    ({ draft, left, workbook, chapters }) => {
      const prompt = workbook.zones.find(
        ({ state, chapter = 0 }) => state === "empty" && chapter <= (chapters?.open ?? Infinity),
      );
      return (
        !draft &&
        prompt &&
        left(/measurement prompts/i) &&
        person(
          "Start each prompt where its data lives, without waiting for its result",
          `"Prompt ${prompt.prompt}", in the "Prompts to run" section`,
          "`The prompts are running`",
        )
      );
    },
  ],
  // Each section's one job, agreed before anything is written for it. A draft made without a map goes
  // on without one.
  [
    "map",
    ({ workbook }) =>
      workbook.mapAgreed === false &&
      person(
        "Say if each section has its own job, in the right order",
        MAP,
        "`Agreed`, or what to move",
      ),
  ],
  ["boxes", ({ workbook, draft }) => boxes(workbook, draft)],
  [
    "missing-map",
    ({ draft, workbook }) =>
      !draft &&
      workbook.mapAgreed === undefined &&
      claude("Write the section map, and ask if they agree", MAP),
  ],
  [
    "close",
    (all) => all.inOpen.length > 0 && !all.inOpen.some(({ name }) => LATE.test(name)) && close(all),
  ],
  [
    "draft",
    ({ draft, left }) =>
      (!draft || left(/full draft/i)) &&
      claude("Write the linking text, generate the Draft tab, and save both tabs", LINKING),
  ],
  // You talk, I write.
  [
    "not-ok",
    ({ refused: [one], rows }) => {
      if (one) {
        return person(`Say what is wrong with the passage "${one}"`, CHAT, "what you would change");
      }
      const wrong = rows.find(({ review }) => review === "Not OK");
      return wrong && rebuild(wrong, `the row "${wrong.name}"`);
    },
  ],
  [
    "keep-it",
    ({ talk }) =>
      talk.toKeep.length > 0 &&
      person(
        `Read your answer as Claude wrote it, "${talk.toKeep[0]}"`,
        CHAT,
        "`Keep it`, or what is wrong",
      ),
  ],
  [
    "talk",
    ({ belowReady, publish, unknown, talk }) => {
      // Their own choice to go on with less.
      if (!belowReady || publish.goOn) return undefined;
      if (unknown.length) {
        return claude(`Copy "${unknown[0]}" from the draft into the workbook`, LINKING);
      }
      const [topic] = talk.topics;
      return person(
        topic
          ? `Answer question ${talk.answered + 1} of ${talk.of}, about your experience in "${topic.section}"`
          : "Tell one more real moment that the article does not hold yet",
        CHAT,
        "two or three spoken sentences, or `go on as it is`",
      );
    },
  ],
  [
    "claims",
    ({ rows, check }) => {
      const claims = rows.filter(({ kind }) => kind === "claim");
      if (claims.some(({ review }) => review === "To review")) {
        return person(
          "Say if each claim is true: pick OK or Not OK",
          'the table "Is it true?"',
          DONE,
        );
      }
      if (!check.length) return undefined;
      if (claims.length) {
        return claude(
          "Copy each OK of the claims table to its passage, and add a row for each claim left",
          LINKING,
        );
      }
      const [{ passage, why }] = check;
      return person(
        `Answer Claude's question about "${passage}" (${why})`,
        CHAT,
        "if it is true, in your own words",
      );
    },
  ],
  // The last rules to publish, then one reading of the text that will go out.
  [
    "placeholders",
    ({ missing }) => {
      const found = missing(PLACEHOLDERS);
      return found && claude(`Replace "${found.items[0]}"`, 'the "Visuals" section');
    },
  ],
  [
    "checks",
    ({ publish }) => {
      const unread = publish.missing.find(({ by }) => by !== "script");
      return (
        unread &&
        claude(`Check "${unread.rule}", then write Checked`, 'the "Still to verify" section')
      );
    },
  ],
  [
    "to-verify",
    ({ missing }) => {
      const unsure = missing(TO_VERIFY);
      return (
        unsure &&
        person(`Say if this is true: "${unsure.items[0]}"`, CHAT, "its source, or `estimate`")
      );
    },
  ],
  [
    "read-aloud",
    ({ step, left, rows }) => {
      if (!step(/read aloud/i)) return addRow("Read aloud");
      if (!left(/read aloud/i)) return undefined;
      const parts = rows.filter(({ kind }) => kind === "part");
      if (parts.some(({ review }) => review === "To review")) {
        return person(
          "Read the draft aloud, one part at a time, and pick OK or Not OK for each",
          'the Draft tab, then the table "Does it sound like you?"',
          DONE,
        );
      }
      if (parts.length) return undefined;
      return person(
        "Read the draft aloud, from the title to the last line",
        DRAFT,
        "all you would change, or `I am satisfied`",
      );
    },
  ],
  [
    "approve",
    ({ left, unapproved }) =>
      left(/read aloud/i) &&
      unapproved > 0 &&
      claude("Record their OK under every passage: `approve.mjs`", LINKING),
  ],
  [
    "close-reading",
    (all) => {
      if (all.inOpen.length && all.release && !all.inOpen.includes(all.release)) return close(all);
      return (
        all.left(/read aloud/i) && claude("Every part is OK: set the read-aloud step to Done", PLAN)
      );
    },
  ],
  ["create-draft", (all) => publishing(all)],
];

/** The names of the rules, in order. */
export const ORDER = RULES.map(([rule]) => rule);

/** The last step: the draft on their platform. @param {Context} context @returns {Next} */
function publishing({ release, pictures }) {
  if (!release) return addRow("Create the draft");
  if (release.state !== "Ready") {
    return claude(`Set "${release.name}" to Ready, generate the final Draft tab, and sync`, PLAN);
  }
  const check = pictures
    ? `, then check that ${pictures === 1 ? "the picture is" : `the ${pictures} pictures are`} there`
    : "";
  return person(
    `Create the draft on your platform: copy the whole Draft tab, paste it${check}`,
    DRAFT,
    "`draft created`",
  );
}

/**
 * For a step of the person: how long it takes, unless the game plan says it, and what they see once
 * it is done.
 * @type {Record<string, { time: string, plan?: RegExp, see: string }>}
 */
const PROMISE = {
  lessons: { time: "1 min", see: "your lesson, saved for the next article" },
  "start-prompts": {
    time: "2 min",
    plan: /measurement prompts/i,
    see: "the prompts running, with nothing to wait for",
  },
  map: { time: "3 min", see: "the map marked Agreed, and the chapter closed" },
  boxes: { time: "5 min", see: "a grade and a correction under each box, or the next chapter" },
  "not-ok": { time: "1 min", see: "the passage written again, from your words" },
  "keep-it": { time: "1 min", see: "your share go up" },
  talk: { time: "1 min", see: "your words in the article, and your share go up" },
  claims: { time: "1 min", see: "one claim less to check" },
  "to-verify": { time: "1 min", see: "one line less to verify" },
  "read-aloud": {
    time: "15 min",
    plan: /read aloud/i,
    see: "each remark fixed in the draft, or the chapter closed",
  },
  "create-draft": {
    time: "5 min",
    plan: /save and publish|create the draft/i,
    see: "100% on the Workbook tab",
  },
};
PROMISE["publish-anyway"] = PROMISE["create-draft"];

/** @param {Article} article @returns {Next} */
export function nextStep(article) {
  const all = context(article);
  for (const [rule, find] of RULES) {
    const found = find(all);
    if (!found) continue;
    if (found.who !== "person") return { ...found, rule };
    const { time, plan, see } = PROMISE[rule];
    return { ...found, time: (plan && all.step(plan)?.time) || time, see, rule };
  }
  // The last rule always finds a step.
  throw new Error("no next step");
}
