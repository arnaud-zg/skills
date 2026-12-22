// The artifact adapter names the regions of the page, and the template draws them. Two copies of one
// fact drift, so this holds them together: a region the adapter names must be in the template, a
// region the template draws must be named by the adapter, and the design rules must stay true of
// the markup.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "vitest";

const read = (relative: string) => readFileSync(new URL(relative, import.meta.url), "utf8");

const adapter = read("../adapters/target.artifact.md");
const template = read("../adapters/report-template.html");
const design = read("../domain/design.md");

// The first column of the adapter's "The page" table: one region per row.
const namedRegions = adapter
  .split("## The page")[1]
  .split("\n## ")[0]
  .split("\n")
  .filter((line) => /^\| [a-z]+ +\|/.test(line))
  .map((line) => line.split("|")[1].trim());

// A region in the template is a `<!-- region: name.` comment.
const drawnRegions = [...template.matchAll(/<!-- region: ([a-z]+)\./g)].map((match) => match[1]);

describe("the adapter and the template name the same regions", () => {
  it("given the adapter's page table, then it names at least the core regions", () => {
    for (const region of ["masthead", "figures", "sections", "sources"]) {
      assert.ok(namedRegions.includes(region), `the adapter does not name ${region}`);
    }
  });

  it("given every region the adapter names, then the template marks it with a region comment", () => {
    // The comments region is the sheet inside a section, so it is checked by its markup below.
    const missing = namedRegions.filter(
      (region) => region !== "comments" && !drawnRegions.includes(region),
    );
    assert.deepEqual(missing, [], `the template lacks: ${missing.join(", ")}`);
  });

  it("given the comments region, then the template draws a comment sheet", () => {
    assert.match(template, /<article\s+class="sheet"/);
  });

  it("given every region the template draws, then the adapter names it", () => {
    const unnamed = drawnRegions.filter((region) => !namedRegions.includes(region));
    assert.deepEqual(unnamed, [], `the adapter does not name: ${unnamed.join(", ")}`);
  });
});

// The first column of the adapter's "Comment sheets" table, and the markup each part needs.
const sheetParts = adapter
  .split("## Comment sheets")[1]
  .split("\n## ")[0]
  .split("\n")
  .filter((line) => /^\| [a-z]+ +\|/.test(line))
  .map((line) => line.split("|")[1].trim());

const SHEET_MARKUP: Partial<Record<string, RegExp>> = {
  head: /class="sheet-head"/,
  meter: /class="meter[\s"]/,
  body: /class="sheet-body"/,
  raw: /<textarea\s+class="raw"\s+hidden>/,
  button: /class="btn copy"/,
  reason: /<details\s+class="reason"/,
  tick: /type="checkbox"\s+data-card=/,
};

describe("every part of a comment sheet the adapter names is in the template", () => {
  it("given the adapter's sheet table, then it names the parts a reviewer relies on", () => {
    for (const part of ["meter", "reason", "button", "tick"]) {
      assert.ok(sheetParts.includes(part), `the adapter's sheet table lacks ${part}`);
    }
  });

  it("given every part the adapter names, then every sheet in the template draws it", () => {
    const unknown = sheetParts.filter((part) => !SHEET_MARKUP[part]);
    assert.deepEqual(unknown, [], `no markup is known for: ${unknown.join(", ")}`);
    const sheets = template.split(/<article\s+class="sheet"/).slice(1);
    assert.ok(sheets.length > 0, "the template has no comment sheet");
    sheets.forEach((sheet, index) => {
      const body = sheet.split("</article>")[0];
      const missing = sheetParts.filter((part) => !SHEET_MARKUP[part]?.test(body));
      assert.deepEqual(missing, [], `sheet ${index + 1} lacks: ${missing.join(", ")}`);
    });
  });

  it("given the adapter asks for filter chips, then the template draws them", () => {
    assert.match(adapter, /filter chips/);
    for (const filter of ["all", "first", "rest"]) {
      assert.match(template, new RegExp(`class="chip"[^>]*data-filter="${filter}"`), filter);
    }
  });

  it("given the adapter asks for a Problem label, then the template draws it in the warning colour", () => {
    assert.match(adapter, /`Problem:` in the warning colour/);
    assert.match(template, /class="label problem">Problem:/);
  });
});

describe("the design rules hold in the markup", () => {
  it("given the template, then it carries no hand-placed SVG", () => {
    assert.doesNotMatch(template, /<svg\b/, "diagrams are Mermaid source, not coordinates");
  });

  it("given the template, then Mermaid is drawn after the fonts are ready", () => {
    assert.match(template, /document\.fonts\.ready/);
  });

  it("given a grid, then the template has no bare 1fr track", () => {
    const css = template.split("<style>")[1].split("</style>")[0];
    const bare = (css.match(/grid-template-columns:[^;]*\b1fr\b[^;]*;/g) ?? []).filter(
      (rule) => !rule.includes("minmax("),
    );
    assert.deepEqual(bare, [], "use minmax(0, 1fr) so a wide child cannot widen the page");
  });

  it("given a child wider than the page, then the page never scrolls sideways and long words wrap", () => {
    assert.match(template, /html,\s*body\s*\{\s*overflow-x: clip;/);
    assert.match(template, /overflow-wrap: break-word;/, "clip alone would cut a long word off");
  });

  it("given a comment sheet, then the exact text is kept in a hidden textarea", () => {
    assert.match(template, /<textarea\s+class="raw"\s+hidden>/);
  });

  it("given the page, then no eyebrow sits above the title", () => {
    const beforeTitle = template.split("<h1>")[0].split("<body>")[1] ?? "";
    assert.doesNotMatch(beforeTitle, /class="(eyebrow|kicker)"/);
  });

  it("given the adapter, then it claims no motion the template cannot draw", () => {
    assert.doesNotMatch(adapter, /connectors draw|draw once on load/);
    assert.doesNotMatch(template, /@keyframes/);
  });

  it("given the design page, then it states ten rules", () => {
    const rules = design.split("\n").filter((line) => /^\| \d+ +\|/.test(line));
    assert.equal(rules.length, 10);
  });
});
