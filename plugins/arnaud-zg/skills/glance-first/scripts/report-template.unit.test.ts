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

  it("given the adapter, then it claims no score meter the template lacks", () => {
    assert.doesNotMatch(adapter, /`score` as a bar/);
    assert.doesNotMatch(template, /class="meter"/);
  });

  it("given the design page, then it states ten rules", () => {
    const rules = design.split("\n").filter((line) => /^\| \d+ +\|/.test(line));
    assert.equal(rules.length, 10);
  });
});
