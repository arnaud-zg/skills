// The one next step of an article, from its numbers: never an opinion. numbers.mjs prints it as
// `next`, and snapshot.mjs as its last line. The first case that holds wins, in the order of
// next-step.md, and the last one always holds, so there is always a next step.
import { PLACEHOLDERS, TO_VERIFY, weakBoxes } from "./publish.mjs";
import { isDone } from "./workbook.mjs";

/**
 * @typedef {{ who: "person" | "Claude" | "nobody", action: string, where?: string, reply?: string }} Next
 * `reply` is what the person writes back, in backticks when it is word for word. "nobody": all done.
 */

const LINKING = 'the "Linking text" section';
const MAP = '"Section map", in the "Article blueprint" section';
const PLAN = "the step table, in the game plan or in its chapter";
const CHAPTERS = "the table of chapters, in the Workbook tab";
const DONE = "`Chapter done`";
// What these steps need is in the rest of the order, not in boxes.
const LATE = /full draft|read aloud|save and publish|lessons/i;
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

/** When the numbers cannot be read: the message names the line. @param {string} message */
export const repair = (message) =>
  claude(`Fix this, then save and run the script again: ${message}`, "the Claude Doc");

/** The next step as one line. @param {Next} next */
export const nextLine = ({ who, action, where, reply }) =>
  [
    `Next step: ${who === "person" ? "you" : who}: ${action}`,
    ...(where ? [`where: ${where}`] : []),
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
 * @param {{ workbook: import("./workbook.mjs").Workbook, words: number, belowReady: boolean, publish: ReturnType<typeof import("./publish.mjs").publishRules>, talk: ReturnType<typeof import("./authorship.mjs").talk>, check: { passage: string, why?: string }[], stamp: unknown[], changedAfterOk: string[], refused: string[], unknown: string[] }} article
 * @returns {Next}
 */
export function nextStep({
  workbook,
  words,
  belowReady,
  publish,
  talk,
  check,
  stamp,
  changedAfterOk,
  refused,
  unknown,
}) {
  const { steps, zones, mapAgreed, chapters } = workbook;
  /** @param {RegExp} name */
  const step = (name) => steps.find((one) => name.test(one.name));
  /** @param {RegExp} name */
  const left = (name) => steps.find((one) => name.test(one.name) && !isDone(one));
  const release = steps.find(({ live }) => live !== undefined);
  const draft = words > 0;

  if (chapters?.wrong) {
    const { chapter, status } = chapters.wrong;
    return claude(`Set chapter ${chapter} to "${status}": only one chapter is open`, CHAPTERS);
  }
  const inOpen = chapters ? steps.filter(({ chapter }) => chapter === chapters.open) : [];
  const close = () => {
    const at = chapters?.open ?? 0;
    const last = !steps.some(({ chapter = 0 }) => chapter > at);
    const then = last ? "" : `, and open chapter ${at + 1}`;
    return claude(`Set the steps of chapter ${at} to Done, close it${then}`, CHAPTERS);
  };

  // The post is live.
  if (release && isDone(release)) {
    if (!step(/lessons/i)) return addRow("Lessons");
    if (!left(/lessons/i)) {
      if (inOpen.length) return close();
      return {
        who: "nobody",
        action: "Everything is done: the post is live, the lessons are saved",
      };
    }
    return person("Answer Claude's question about how this article went", CHAT, "your answer");
  }

  const publishing = () => {
    if (!release) return addRow("Save and publish");
    if (release.state !== "Ready") {
      return claude(`Set "${release.name}" to Ready, generate the final Draft tab, and sync`, PLAN);
    }
    return person("Publish the article on your platform", DRAFT, "the link of the post");
  };
  if (draft && publish.decision) return publishing();

  // Claude's own records, before any other change.
  if (stamp.length) return claude("Write each code of `review.stamp` beside its OK", LINKING);
  if (changedAfterOk.length) {
    return claude(
      `Set the review of "${changedAfterOk[0]}" to To review, and remove its code`,
      LINKING,
    );
  }

  // Before the draft.
  if (!draft) {
    const setup = left(/pre-?flight|first snapshot/i);
    if (setup) return claude(`Do "${setup.name}", then set it to Done`, PLAN);
    const prompt = zones.find(
      ({ state, chapter = 0 }) => state === "empty" && chapter <= (chapters?.open ?? Infinity),
    );
    if (prompt && left(/measurement prompts/i)) {
      return person(
        "Start each prompt where its data lives, without waiting for its result",
        `"Prompt ${prompt.prompt}", in the "Prompts to run" section`,
        "`The prompts are running`",
      );
    }
  }
  // Each section's one job, agreed before anything is written for it. A draft made without a map
  // goes on without one.
  if (mapAgreed === false) {
    return person(
      "Say if each section has its own job, in the right order",
      MAP,
      "`Agreed`, or what to move",
    );
  }
  const open = boxes(workbook, draft);
  if (open) return open;
  if (!draft && mapAgreed === undefined) {
    return claude("Write the section map, and ask if they agree", MAP);
  }
  if (inOpen.length && !inOpen.some(({ name }) => LATE.test(name))) return close();
  if (!draft || left(/full draft/i)) {
    return claude("Write the linking text, generate the Draft tab, and save both tabs", LINKING);
  }

  // You talk, I write.
  if (refused.length) {
    return person(
      `Say what is wrong with the passage "${refused[0]}"`,
      LINKING,
      "what you would change",
    );
  }
  const rows = workbook.rows;
  const wrong = rows.find(({ review }) => review === "Not OK");
  if (wrong) return rebuild(wrong, `the row "${wrong.name}"`);
  if (talk.toKeep.length) {
    return person(
      `Read your answer as Claude wrote it, "${talk.toKeep[0]}"`,
      LINKING,
      "`Keep it`, or what is wrong",
    );
  }
  if (belowReady) {
    if (unknown.length) {
      return claude(`Copy "${unknown[0]}" from the draft into the workbook`, LINKING);
    }
    const [topic] = talk.topics;
    return person(
      topic
        ? `Answer question ${talk.answered + 1} of ${talk.of}, about your experience in "${topic.section}"`
        : "Tell one more real moment that the article does not hold yet",
      CHAT,
      "two or three spoken sentences",
    );
  }
  const claims = rows.filter(({ kind }) => kind === "claim");
  if (claims.some(({ review }) => review === "To review")) {
    return person("Say if each claim is true: pick OK or Not OK", 'the table "Is it true?"', DONE);
  }
  if (claims.length && check.length) {
    return claude(
      "Copy each OK of the claims table to its passage, and add a row for each claim left",
      LINKING,
    );
  }
  if (check.length) {
    const [{ passage, why }] = check;
    return person(
      `Answer Claude's question about "${passage}" (${why})`,
      LINKING,
      "if it is true, in your own words",
    );
  }

  // The last rules to publish, then one reading of the text that will go out.
  /** @param {string} rule */
  const missing = (rule) => publish.missing.find((one) => one.rule === rule);
  const placeholder = missing(PLACEHOLDERS);
  if (placeholder) return claude(`Replace "${placeholder.items[0]}"`, 'the "Visuals" section');
  const unread = publish.missing.find(({ by }) => by !== "script");
  if (unread) {
    return claude(`Check "${unread.rule}", then write Checked`, 'the "Still to verify" section');
  }
  const unsure = missing(TO_VERIFY);
  if (unsure) {
    return person(
      `Say if this is true: "${unsure.items[0]}"`,
      'the "Still to verify" section',
      "its source, or `estimate`",
    );
  }
  if (!step(/read aloud/i)) return addRow("Read aloud");
  if (left(/read aloud/i)) {
    const parts = rows.filter(({ kind }) => kind === "part");
    if (parts.some(({ review }) => review === "To review")) {
      return person(
        "Read the draft aloud, one part at a time, and pick OK or Not OK for each",
        'the Draft tab, then the table "Does it sound like you?"',
        DONE,
      );
    }
    if (parts.length) return claude("Every part is OK: set the read-aloud step to Done", PLAN);
    return person(
      "Read the draft aloud, from the title to the last line",
      DRAFT,
      "all you would change, or `I am satisfied`",
    );
  }
  if (inOpen.length && release && !inOpen.includes(release)) return close();
  return publishing();
}
