import { readFileSync } from "node:fs";
import path from "node:path";

// The template is three pages so each fits its context budget. Joined in this order, they are the
// whole workbook, which is what the scripts read.
const PARTS = ["template.md", "template-plan.md", "template-notes.md"];

export const wholeTemplate = () =>
  PARTS.map((name) => readFileSync(path.join(import.meta.dirname, "..", name), "utf8")).join("\n");
