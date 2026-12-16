// What the Claude Docs connector would answer for a saved workbook, for the tests: the same shapes,
// with invented ids. Only tables and paragraphs, which is all that the scripts look for.
import { parseWorkbook } from "./workbook.mjs";

const STATES = ["To do", "In review", "Done"];
const RELEASES = ["Not ready", "Ready", "Done"];
export const DOC = "00000000-train";
const frame = { slug: DOC, url: `https://claude.ai/artifact/${DOC}` };

/** @param {string} text */
const safe = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** @param {string} workbook */
const names = (workbook) =>
  [...workbook.matchAll(/^# (Chapter \d+: .*)$/gm)].map(([, name]) => name);

/** The read of the doc itself. @param {string} workbook */
export function answerOf(workbook) {
  const { open = 1 } = parseWorkbook(workbook).chapters ?? {};
  const tabs = [
    "Workbook",
    ...names(workbook).map((name, at) => (at + 1 < open ? `✅ ${name}` : name)),
    "📦 Material for Claude",
    "Draft",
  ].map((name, at) => ({ id: `tab-${at}`, name }));
  return {
    verdict: "allow",
    value: { tabs: Object.fromEntries(tabs.map(({ id, name }) => [id, { name }])) },
    files: tabs.map(({ id, name }, at) => ({ id, name, content: { id: bodyId(at) } })),
    frame,
  };
}

/** @param {number} at */
const bodyId = (at) => `body-${at}`;

/** The `view` of one tab. @param {string} workbook @param {"dashboard" | "material"} tab */
export function viewOf(workbook, tab) {
  const plan = workbook.indexOf("## 0. Game plan");
  const text =
    tab === "material" ? workbook.slice(plan) : workbook.slice(0, workbook.indexOf("# Chapter 1"));
  let last = 0;
  const id = () => (last++ ? `.${last}` : `train.${last}`);
  /** @param {string} words */
  const paragraph = (words) =>
    `<paragraph id='${id()}' h='h${last}'><text id='${id()}'>${words}</text></paragraph>`;
  /** @param {string} state @param {string} step */
  const menu = (state, step) => {
    const release = /create the draft/i.test(step);
    const index = (release ? RELEASES : STATES).indexOf(state);
    const list = release ? "releases" : "states";
    return `<paragraph id='${id()}' h='h${last}'><dropdown id='${id()}' enum='${list}' index='${index}'>${state}</dropdown></paragraph>`;
  };
  /** @type {string[]} */
  const xml = [];
  let table = false;
  for (const line of text.split("\n")) {
    if (!line.startsWith("|")) {
      if (table) xml.push("</table>");
      table = false;
      if (line.trim()) xml.push(paragraph(safe(line.replace(/\*\*/g, ""))));
      continue;
    }
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (/^-+$/.test(cells[0])) continue;
    const head = !table;
    if (head) xml.push(`<table id='${id()}' h='h${last}'>`);
    table = true;
    const row = cells.map((cell, at) => {
      const state = !head && tab === "material" && at === 0 && cells.length === 5;
      return `<cell id='${id()}'>${state ? menu(cell, cells[1]) : paragraph(safe(cell))}</cell>`;
    });
    xml.push(`<row id='${id()}'>${row.join("")}</row>`);
  }
  if (table) xml.push("</table>");
  const node = bodyId(tab === "material" ? names(workbook).length + 1 : 0);
  return {
    verdict: "allow",
    data: { rev: 7, xml: `<doc node='${node}' rev='7'>${xml.join("")}</doc>`, complete: true },
    frame,
  };
}
