#!/usr/bin/env node
// Prints every number of an article as JSON: quest grade, progress, words, reading time, the share
// that comes from the person, then its level, whether it is ready to publish, what to ask the person
// about (talk), and what to review.
//
// Usage: node numbers.mjs <article folder>
//
// It reads workbook.md and article.md there, and changes nothing. The grades themselves are Claude's
// judgment, written in the workbook: this only reads and averages them. Exit 0 with the JSON on
// stdout, 2 when a value cannot be read, with the missing line. Node only, no dependencies.
import { run } from "./article.mjs";

await run(({ by, ...article }) => {
  console.error(`Levels by ${by}`);
  return `${JSON.stringify(article, null, 2)}\n`;
});
