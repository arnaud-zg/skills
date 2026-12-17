#!/usr/bin/env node
// Prints the one next step of an article as JSON (next: who does it, the action, where, and the reply
// to wait for), then every number: quest grade, progress, words, reading time, the share that comes
// from the person (and `ifAllOk`, what it becomes if they pick OK everywhere), its level, whether it is
// ready to publish, what to ask the person about (talk), and what to review.
//
// Usage: node numbers.mjs <article folder>
//
// It reads workbook.md and article.md there, and changes nothing. The grades themselves are Claude's
// judgment, written in the workbook: this only reads and averages them. Exit 0 with the JSON on
// stdout. Exit 2 when a value cannot be read, with the missing line, and only `next`: to fix it. Node
// only, no dependencies.
import { run } from "./article.mjs";
import { repair } from "./next.mjs";

/** @param {object} value */
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

await run(
  ({ by, ...article }) => {
    console.error(`Levels by ${by}`);
    return json(article);
  },
  (message) => json({ next: repair(message) }),
);
