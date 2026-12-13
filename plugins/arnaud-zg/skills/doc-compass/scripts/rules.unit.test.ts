import { describe, expect, test } from "vitest";

import { anchorsOf, inspectDocs, isGravestone, QUADRANTS, slugOf } from "./rules.mjs";

type Pages = Record<string, string>;

const HOME = "[🏠 Home](README.md)";

/** A page that opens with the breadcrumb, so only what the test adds can break a rule. */
function page(title: string, body = "", home = HOME) {
  return `# ${title}\n\n${home} · **${title}**\n\n${body}\n`;
}

/** An index linking every page it is given, so they are all reached. */
function indexOf(...files: string[]) {
  return `# Docs\n\n${files.map((file) => `- [${file}](${file})`).join("\n")}\n`;
}

function findingsOf(pages: Pages, options = {}) {
  return inspectDocs(new Map(Object.entries(pages)), options).map(({ rule, file, line }) => ({
    rule,
    file,
    line,
  }));
}

describe("a docs set that holds", () => {
  test("given an index and four quadrant pages that link home, then nothing is found", () => {
    const pages: Pages = { "README.md": indexOf(...QUADRANTS.map(([file]) => file)) };
    for (const [file, title] of QUADRANTS) pages[file] = page(title);
    expect(findingsOf(pages)).toEqual([]);
  });
});

describe("indexed", () => {
  test("given a page no link reaches, then it is reported on its first line", () => {
    expect(findingsOf({ "README.md": indexOf(), "lost.md": page("Lost") })).toEqual([
      { rule: "indexed", file: "lost.md", line: 1 },
    ]);
  });

  test("given a page reached through another page, then it counts as indexed", () => {
    const pages = {
      "README.md": indexOf("adr/README.md"),
      "adr/README.md": page("ADRs", "- [One](ADR-001-one.md)", "[Home](../README.md)"),
      "adr/ADR-001-one.md": page("One", "", "[Home](../README.md)"),
    };
    expect(findingsOf(pages)).toEqual([]);
  });

  test("given a link to a folder, then it reaches that folder's README.md but opens a listing", () => {
    const pages = {
      "README.md": "# Docs\n\n[Decisions](adr/)\n",
      "adr/README.md": page("ADRs", "", "[Home](../README.md)"),
    };
    expect(findingsOf(pages)).toEqual([{ rule: "resolves", file: "README.md", line: 3 }]);
  });

  test("given a gravestone nobody links, then it is exempt from the index and the frame", () => {
    const pages = { "README.md": indexOf(), "old.md": "# Old screens (moved)\n\nSee new.md.\n" };
    expect(findingsOf(pages)).toEqual([]);
  });

  test("given no index at all, then that is the one finding about the index", () => {
    expect(findingsOf({ "a.md": "# A\n" })).toEqual([
      { rule: "indexed", file: "README.md", line: 1 },
    ]);
  });

  test("given a named index, then it is read instead of README.md", () => {
    expect(
      findingsOf(
        { "index.md": "# Docs\n\n[A](a.md)\n", "a.md": "# A\n\n[Home](index.md)\n" },
        { index: "index.md" },
      ),
    ).toEqual([]);
  });
});

describe("resolves", () => {
  test("given a link to a page that does not exist, then the line is reported", () => {
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", "See [gone](gone.md).") };
    expect(findingsOf(pages)).toEqual([{ rule: "resolves", file: "a.md", line: 5 }]);
  });

  test("given an anchor no heading makes, then it is reported, and a real one is not", () => {
    const body =
      "## Check or write a skill\n\n[good](#check-or-write-a-skill) [bad](#check-a-skill)";
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", body) };
    expect(findingsOf(pages)).toEqual([{ rule: "resolves", file: "a.md", line: 7 }]);
  });

  test("given headings with emoji, inline code and repeats, then anchors follow GitHub", () => {
    const anchors = anchorsOf(
      "## 🚀 Tutorial\n## The lane: `pnpm verify` / `deep`\n## Steps\n## Steps\n",
    );
    expect([...anchors]).toEqual(["-tutorial", "the-lane-pnpm-verify--deep", "steps", "steps-1"]);
    expect(slugOf("[A link](x.md) and *bold*")).toBe("a-link-and-bold");
  });

  test("given links in code, URLs and absolute paths, then none of them is checked", () => {
    const body =
      "`[x](gone.md)`\n\n```md\n[y](gone.md)\n```\n\n[web](https://x.dev) [root](/abs.md)";
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", body) };
    expect(findingsOf(pages)).toEqual([]);
  });

  test("given a link outside the pages, then the exists option decides", () => {
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", "[code](../src/x.ts)") };
    expect(findingsOf(pages, { exists: () => true })).toEqual([]);
    expect(findingsOf(pages, { exists: () => false })).toEqual([
      { rule: "resolves", file: "a.md", line: 5 },
    ]);
  });

  test("given a link to a folder outside the pages, then it is reported, and a file in it is not", () => {
    const body = "[pkg](../packages/x) [readme](../packages/x/README.md)";
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", body) };
    const options = { exists: () => true, isFolder: (path: string) => !path.endsWith(".md") };
    expect(findingsOf(pages, options)).toEqual([{ rule: "resolves", file: "a.md", line: 5 }]);
  });

  test("given a GitHub tree URL, then it is reported, and a blob URL is not", () => {
    const body =
      "[guides](https://github.com/o/r/tree/main/docs) [how-to](https://github.com/o/r/blob/main/docs/how-to.md)";
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", body) };
    expect(findingsOf(pages)).toEqual([{ rule: "resolves", file: "a.md", line: 5 }]);
  });

  test("given an anchor into a page outside, then it is checked against that page's headings", () => {
    const pages = {
      "README.md": indexOf("a.md"),
      "a.md": page("A", "[x](../CONTRIBUTING.md#setup)"),
    };
    const options = { exists: () => true, readOutside: () => "# Contributing\n## Install\n" };
    expect(findingsOf(pages, options)).toEqual([{ rule: "resolves", file: "a.md", line: 5 }]);
  });
});

describe("framed", () => {
  test("given a page with no link home near its top, then it is reported", () => {
    const late = `# A\n${"\n".repeat(12)}${HOME}\n`;
    expect(findingsOf({ "README.md": indexOf("a.md"), "a.md": late })).toEqual([
      { rule: "framed", file: "a.md", line: 1 },
    ]);
  });
});

describe("framed, in a nested docs set", () => {
  test("given pages that link their section's README, then they count as framed", () => {
    const pages = {
      "README.md": indexOf("tool/README.md"),
      "tool/README.md": page("Tool", "- [Guide](guide.md)", "[Home](../README.md)"),
      "tool/guide.md": page("Guide", "", "[Tool](README.md)"),
    };
    expect(findingsOf(pages)).toEqual([]);
  });

  test("given a section README that links only itself, then it is not framed", () => {
    const pages = {
      "README.md": indexOf("tool/README.md"),
      "tool/README.md": page("Tool", "", "[Tool](README.md)"),
    };
    expect(findingsOf(pages)).toEqual([{ rule: "framed", file: "tool/README.md", line: 1 }]);
  });

  test("given a README in a sibling folder, then it does not frame the page", () => {
    const pages = {
      "README.md": indexOf("a/README.md", "b/page.md"),
      "a/README.md": page("A", "", "[Home](../README.md)"),
      "b/page.md": page("Page", "", "[A](../a/README.md)"),
    };
    expect(findingsOf(pages)).toEqual([{ rule: "framed", file: "b/page.md", line: 1 }]);
  });
});

describe("superseded", () => {
  test("given an ADR superseded by one that never links back, then the status line is reported", () => {
    const pages = {
      "README.md": indexOf("adr-1.md", "adr-2.md"),
      "adr-1.md": page("ADR 1", "**Status:** Superseded by [ADR 2](adr-2.md)"),
      "adr-2.md": page("ADR 2", "**Status:** Accepted"),
    };
    expect(findingsOf(pages)).toEqual([{ rule: "superseded", file: "adr-1.md", line: 5 }]);
  });

  test("given the newer ADR links back, then the pair holds", () => {
    const pages = {
      "README.md": indexOf("adr-1.md", "adr-2.md"),
      "adr-1.md": page("ADR 1", "**Status:** Superseded by [ADR 2](adr-2.md)"),
      "adr-2.md": page("ADR 2", "**Status:** Accepted. Supersedes [ADR 1](adr-1.md)"),
    };
    expect(findingsOf(pages)).toEqual([]);
  });
});

describe("generated", () => {
  test("given a header naming a source, then the sourceExists option decides", () => {
    const body = "> Generated by `pnpm diagram` from `packages/engine`. Edit the source.";
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", body) };
    expect(findingsOf(pages, { sourceExists: () => true })).toEqual([]);
    expect(
      findingsOf(pages, { sourceExists: (source: string) => source !== "packages/engine" }),
    ).toEqual([{ rule: "generated", file: "a.md", line: 5 }]);
  });
});

describe("small", () => {
  test("given a page of 301 lines, then it is reported on line 301, and 300 is fine", () => {
    const fill = (count: number) => Array.from({ length: count - 4 }, () => "text").join("\n");
    const ok = { "README.md": indexOf("a.md"), "a.md": page("A", fill(300)) };
    const over = { "README.md": indexOf("a.md"), "a.md": page("A", fill(301)) };
    expect(findingsOf(ok)).toEqual([]);
    expect(findingsOf(over)).toEqual([{ rule: "small", file: "a.md", line: 301 }]);
  });
});

describe("banned", () => {
  test("given banned strings, then each one in prose is reported, and code is left alone", () => {
    const pages = { "README.md": indexOf("a.md"), "a.md": page("A", "one — two\n\n`a — b`") };
    expect(findingsOf(pages)).toEqual([]);
    expect(findingsOf(pages, { banned: ["—"] })).toEqual([
      { rule: "banned", file: "a.md", line: 5 },
    ]);
  });
});

describe("isGravestone", () => {
  test("given a title ending in (moved), then the page is a gravestone, and otherwise not", () => {
    expect(isGravestone("# Screens (moved)\n")).toBe(true);
    expect(isGravestone("# Screens\n\nIt moved.\n")).toBe(false);
  });
});

describe("examples", () => {
  const options = (tested: string[] = []) => ({
    exists: (target: string) => target.startsWith("../examples/"),
    isExample: (target: string) => target.startsWith("../examples/"),
    isTested: (target: string) => tested.includes(target),
  });

  test("given a reference page with no example file, then it is reported on its first line", () => {
    const pages = { "README.md": indexOf("reference.md"), "reference.md": page("📖 Reference") };
    expect(findingsOf(pages, options())).toEqual([
      { rule: "examples", file: "reference.md", line: 1 },
    ]);
  });

  test("given an example file no test runs, then the link is reported on its line", () => {
    const pages = {
      "README.md": indexOf("how-to.md"),
      "how-to.md": page("🛠️ How-to guides", "[Basic](../examples/basic.ts)"),
    };
    expect(findingsOf(pages, options())).toEqual([
      { rule: "examples", file: "how-to.md", line: 5 },
    ]);
  });

  test("given a tested example on each working page, then nothing is found", () => {
    const pages = {
      "README.md": indexOf("reference.md", "tutorial.md"),
      "reference.md": page("📖 Reference", "[Basic](../examples/basic.ts)"),
      "tutorial.md": page("🚀 Tutorial"),
    };
    expect(findingsOf(pages, options(["../examples/basic.ts"]))).toEqual([]);
  });

  test("given no examples folder, then the rule stays off", () => {
    const pages = { "README.md": indexOf("reference.md"), "reference.md": page("📖 Reference") };
    expect(findingsOf(pages)).toEqual([]);
  });
});

describe("titled", () => {
  test("given a tutorial titled with its subject, then its title line is reported", () => {
    const pages = {
      "README.md": indexOf("tutorial.md"),
      "tutorial.md": page("🚀 Tutorial: build a kit in ten steps"),
    };
    expect(findingsOf(pages)).toEqual([{ rule: "titled", file: "tutorial.md", line: 1 }]);
  });

  test("given a page that is not a quadrant, then any title holds", () => {
    const pages = {
      "README.md": indexOf("how-to-rotate-keys.md"),
      "how-to-rotate-keys.md": page("Rotate the API key"),
    };
    expect(findingsOf(pages)).toEqual([]);
  });
});

describe("listed", () => {
  const howTo = (top: string) =>
    page(
      "🛠️ How-to guides",
      `${top}\n\n## Rotate the key\n\nStep.\n\n## Revoke a key\n\nStep.\n\n## Example\n\nA file.`,
    );

  test("given two tasks and no list at the top, then the first task is reported", () => {
    const pages = { "README.md": indexOf("how-to.md"), "how-to.md": howTo("One task each.") };
    expect(findingsOf(pages)).toEqual([{ rule: "listed", file: "how-to.md", line: 7 }]);
  });

  test("given a list of every task in order, then it holds, and the closing example needs no row", () => {
    const list = "- [Rotate the key](#rotate-the-key)\n- [Revoke a key](#revoke-a-key)";
    const pages = { "README.md": indexOf("how-to.md"), "how-to.md": howTo(list) };
    expect(findingsOf(pages)).toEqual([]);
  });

  test("given the list out of order, then it is reported", () => {
    const list = "- [Revoke a key](#revoke-a-key)\n- [Rotate the key](#rotate-the-key)";
    const pages = { "README.md": indexOf("how-to.md"), "how-to.md": howTo(list) };
    expect(findingsOf(pages)).toEqual([{ rule: "listed", file: "how-to.md", line: 8 }]);
  });

  test("given a how-to with one task, then it needs no list", () => {
    const pages = {
      "README.md": indexOf("how-to.md"),
      "how-to.md": page("🛠️ How-to guides", "## Rotate the key\n\nStep."),
    };
    expect(findingsOf(pages)).toEqual([]);
  });
});

describe("entry", () => {
  const url = "https://github.com/acme/kit/blob/main/docs/kit/";
  const block = (base: string) =>
    [
      "# kit\n\nIt does one thing.\n\n## 📚 Documentation\n",
      "| If you want to…              | Read |",
      "| ---------------------------- | ---- |",
      `| learn by doing, from scratch | 🚀 [Tutorial](${base}tutorial.md) |`,
      `| look up a command or field   | 📖 [Reference](${base}reference.md) |`,
      "\n## License\n",
    ].join("\n");
  const docs = {
    "README.md": indexOf("kit/tutorial.md", "kit/reference.md"),
    "kit/tutorial.md": page("🚀 Tutorial", "", "[Home](../README.md)"),
    "kit/reference.md": page("📖 Reference", "", "[Home](../README.md)"),
  };
  const entry = (text: string) => ({
    entry: { file: "../packages/kit/README.md", text, url, folder: "kit/" },
  });

  test("given the block linking each page at the repository's address, then it holds", () => {
    expect(findingsOf(docs, entry(block(url)))).toEqual([]);
  });

  test("given another branch, then it holds too", () => {
    expect(findingsOf(docs, entry(block(url.replace("/main/", "/next/"))))).toEqual([]);
  });

  test("given links to the repository's old name, then each one is reported on its line", () => {
    const old = url.replace("/kit/blob", "/old-kit/blob");
    expect(findingsOf(docs, entry(block(old)))).toEqual([
      { rule: "entry", file: "../packages/kit/README.md", line: 9 },
      { rule: "entry", file: "../packages/kit/README.md", line: 10 },
    ]);
  });

  test("given a README with no block, then it is reported on its first line", () => {
    expect(findingsOf(docs, entry("# kit\n\n## 📚 Docs\n"))).toEqual([
      { rule: "entry", file: "../packages/kit/README.md", line: 1 },
    ]);
  });

  const changelog = "https://github.com/acme/kit/blob/main/packages/kit/CHANGELOG.md";
  const withChangelog = (text: string) => ({
    entry: { file: "../packages/kit/README.md", text, url, folder: "kit/", changelog },
  });

  test("given a changelog beside the README and its row in the block, then it holds", () => {
    const text = block(url).replace(
      "\n\n## License",
      `\n| see what changed in each release | 📜 [Changelog](${changelog}) |\n\n## License`,
    );
    expect(findingsOf(docs, withChangelog(text))).toEqual([]);
  });

  test("given a changelog beside the README but no row for it, then the block is reported", () => {
    expect(findingsOf(docs, withChangelog(block(url)))).toEqual([
      { rule: "entry", file: "../packages/kit/README.md", line: 5 },
    ]);
  });
});
