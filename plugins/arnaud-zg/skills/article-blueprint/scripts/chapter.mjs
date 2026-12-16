#!/usr/bin/env node
// Closes the open chapter and opens the next: prints the one `batch` that does it in the doc, and does
// the same in workbook.md.
//
// Usage: node chapter.mjs <article folder> --reads <path>... [--doc <link>] [--created]
//
// It decides nothing: the chapter closes only when the next step of numbers.mjs is to close it. After
// the last chapter, --created says that the person wrote "draft created".
// --reads: where the connector's answers landed, a file or the folder of transcripts with --doc. It
// needs three: the doc itself, and the `view` of the Workbook tab and of Claude's material.
// The batch sets the steps to Done, the two statuses, a ✅ on the tab's name, and "Do this next".
// No dropdown of that kind shows Done yet? It also needs a read of its enum.
// Exit 0 with the batch on stdout, 1 when the chapter cannot close, with the step that is left, 2 when
// a read is missing; then nothing is written. Node only, no dependencies.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { articleNumbers, readArticle } from "./article.mjs";
import { all, batchOf, content, edit, NotRead, readDoc, textOf } from "./doc.mjs";
import { nextLine } from "./next.mjs";
import {
  CHAPTER_COLUMNS,
  chapterStatus,
  COLUMNS,
  isDone,
  isExtra,
  parseWorkbook,
} from "./workbook.mjs";

class Open extends Error {}

/** @typedef {import("./doc.mjs").Node} Node */
/** @typedef {import("./doc.mjs").View} View */

/** The cells of a table, row by row. @param {Node} table */
const grid = (table) => all([table], "row").map((row) => all([row], "cell"));
/** @param {Node[]} row */
const words = (row) => row.map((cell) => textOf(cell).trim());

/** The view that has a table with these first columns, and its tables. @param {View[]} views @param {string[]} columns @param {string} tab */
function tablesOf(views, columns, tab) {
  for (const view of views) {
    const tables = all(view.blocks, "table").filter((table) => {
      const head = words(grid(table)[0] ?? []);
      return columns.every((name, at) => head[at] === name);
    });
    if (tables.length) return { view, tables };
  }
  throw new NotRead(`no whole view of ${tab} → read that tab with {"kind":"view"}, then run again`);
}

/**
 * A cell's new value: its dropdown set to the option of that name, or its words.
 * @param {{ view: View, table: Node, row: number, col: number, value: string, menus?: string[][] }} cell
 */
function setCell({ view, table, row, col, value, menus = [] }) {
  const cell = grid(table)[row][col];
  const [menu] = all([cell], "dropdown");
  if (!menu) {
    const within = { kind: "cell", table: table.id, row, col };
    const target = { kind: "find", text: textOf(cell).trim(), within };
    return { op: "replace", target, with: content(value) };
  }
  const same = all(view.blocks, "dropdown").find(
    (one) => one.attrs.enum === menu.attrs.enum && textOf(one).trim() === value,
  );
  const now = textOf(menu).trim();
  // The answer does not say which enum it is: it is the one that holds both values.
  const options = menus.find((names) => names.includes(now) && names.includes(value));
  const index = same ? Number(same.attrs.index) : (options?.indexOf(value) ?? -1);
  if (index < 0) {
    throw new NotRead(
      `no dropdown shows "${value}" yet → read the enum ${menu.attrs.enum}, then run again. No such option? Add it`,
    );
  }
  const [paragraph] = all([cell], "paragraph");
  return {
    op: "replace",
    target: { kind: "blocks", ids: [paragraph.id] },
    ifHash: paragraph.attrs.h,
    ifRev: view.rev,
    with: {
      ...content("<?claude block done?>", "markdown"),
      blocks: { done: { type: "dropdown", enum: menu.attrs.enum, index } },
    },
  };
}

/** The same in the saved file. @param {string} text @param {number} at @param {Set<string>} steps */
function inFile(text, at, steps) {
  let listing = 0;
  let planning = false;
  return text
    .split("\n")
    .map((line) => {
      if (!line.startsWith("|")) {
        [listing, planning] = [0, false];
        return line;
      }
      const row = line.split(/(?<!\\)\|/);
      const cell = row.slice(1, -1).map((one) => one.trim());
      if (cell.join("|") === CHAPTER_COLUMNS.join("|")) listing = 1;
      else if (cell.join("|") === COLUMNS.join("|")) planning = true;
      else if (!/^:?-+:?$/.test(cell[0])) {
        if (listing) {
          const status = chapterStatus(listing++, at + 1);
          if (status !== cell[1]) row[2] = ` ${status} `;
        } else if (planning && steps.has(cell[1])) row[1] = " Done ";
      }
      return row.join("|");
    })
    .join("\n");
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      reads: { type: "string", multiple: true, default: [] },
      doc: { type: "string" },
      created: { type: "boolean" },
    },
  });
  const [folder] = positionals;
  if (!folder || !values.reads.length) {
    throw new NotRead("usage: chapter.mjs <article folder> --reads <path>... [--doc <link>]");
  }
  const { next } = await readArticle(folder);
  const creating = ["create-draft", "publish-anyway"].includes(next.rule ?? "");
  if (values.created ? !(creating && next.who === "person") : !next.rule?.startsWith("close")) {
    throw new Open(`the open chapter cannot close yet. ${nextLine(next)}`);
  }
  const path = join(folder, "workbook.md");
  const text = readFileSync(path, "utf8");
  const { chapters, steps } = parseWorkbook(text);
  if (!chapters || chapters.open > chapters.of) {
    throw new Open("this workbook has no open chapter → set the step's dropdown yourself");
  }
  const at = chapters.open;
  // Once the draft is created, all is closed: "Publish anyway" may have skipped a chapter.
  const to = values.created ? chapters.of : at;
  const left = steps.filter(
    ({ chapter = 0, ...one }) => chapter >= at && chapter <= to && !isExtra(one) && !isDone(one),
  );

  const doc = readDoc(values.reads, values.doc);
  const board = tablesOf(doc.views, CHAPTER_COLUMNS, "the Workbook tab");
  const plan = tablesOf(doc.views, COLUMNS.slice(0, 2), "Claude's material");
  /** @param {number} chapter */
  const tab = (chapter) => {
    const found = doc.tabs.find(({ name }) => new RegExp(`\\bChapter ${chapter}\\b`).test(name));
    if (!found) throw new NotRead(`no tab "Chapter ${chapter}" in the doc`);
    return found;
  };

  const [table] = board.tables;
  const status = grid(table).map(words);
  const dashboard = [];
  for (let chapter = at; chapter <= Math.min(to + 1, chapters.of); chapter++) {
    const value = chapterStatus(chapter, to + 1);
    if (status[chapter]?.[1] === value) continue;
    dashboard.push(setCell({ view: board.view, table, row: chapter, col: 1, value }));
  }
  const line = board.view.blocks.find((block) => /^(?:Do this next|Status)\b/.test(textOf(block)));
  if (!line) throw new NotRead('no "Do this next" line in the Workbook tab → add it');
  const closing = to === chapters.of;
  dashboard.push({
    op: "replace",
    target: { kind: "blocks", ids: [line.id] },
    ifHash: line.attrs.h,
    ifRev: board.view.rev,
    with: closing
      ? content("**All done: 100%.** The draft is on your platform.", "markdown")
      : {
          ...content("**Do this next:** <?claude block next?>", "markdown"),
          blocks: { next: { type: "mention", ref: `file/${tab(at + 1).id}` } },
        },
  });

  const done = left.map(({ name }) => {
    for (const one of plan.tables) {
      const row = grid(one).findIndex((cells) => words(cells)[1] === name);
      if (row >= 0) {
        return setCell({
          view: plan.view,
          table: one,
          row,
          col: 0,
          value: "Done",
          menus: doc.menus,
        });
      }
    }
    throw new NotRead(`no row "${name}" in the view of Claude's material → read it again`);
  });

  /** @type {{ op: string, path: string[], value: string }[]} */
  const patch = [];
  for (let chapter = at; chapter <= to; chapter++) {
    const { id, name } = tab(chapter);
    if (!name.startsWith("✅")) {
      patch.push({ op: "set", path: ["tabs", id, "name"], value: `✅ ${name}` });
    }
  }
  const members = [
    ...(done.length ? [edit(plan.view.node, done)] : []),
    edit(board.view.node, dashboard),
    ...(patch.length
      ? [
          {
            verb: "update",
            ref: { object: "project", id: doc.id },
            payload: { kind: "patch", patch },
          },
        ]
      : []),
  ];
  const closed = inFile(text, to, new Set(left.map((one) => one.name)));
  const article = (await readDraft(folder)) ?? undefined;
  const after = await articleNumbers(closed, article, folder);
  writeFileSync(path, closed);
  console.info(JSON.stringify(batchOf(doc.id, members)));
  console.error(`✓ chapter ${to} is closed in ${path}. ${after.at}`);
  console.error(nextLine(after.next));
}

/** @param {string} folder */
async function readDraft(folder) {
  try {
    return readFileSync(join(folder, "article.md"), "utf8");
  } catch {
    return undefined;
  }
}

try {
  await main();
} catch (error) {
  console.error(`✗ ${/** @type {Error} */ (error).message}`);
  console.error("Nothing was written");
  process.exitCode = error instanceof Open ? 1 : 2;
}
