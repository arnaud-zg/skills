# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🧭 doc-compass](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**Doc-compass command, exit codes and rules.**

Everything to look up. For the reasons behind it, see the [Explanation](explanation.md).

## Command

Source of truth: [`scripts/check-docs.mjs`](../../skills/doc-compass/scripts/check-docs.mjs).

```text
node scripts/check-docs.mjs [<folder> [--index <page>] | <page.md>] [--ban <text>]... [--json]
```

| Option           | Default                                     | Effect                                                                      |
| ---------------- | ------------------------------------------- | --------------------------------------------------------------------------- |
| `<folder>`       | the sets in `doc-compass.json`, else `docs` | one folder to check, read recursively, instead of the config's sets         |
| `<page.md>`      |                                             | in place of a folder: that one page alone, as its own index                 |
| `--index <page>` | `README.md`                                 | that folder's index, from inside it. It may sit above it, as `../README.md` |
| `--ban <text>`   | none                                        | a string no page may hold outside code. It adds to the config's             |
| `--json`         | off                                         | print `{ sets: [{ docs, pages }], findings }` instead of text               |
| `-h`, `--help`   |                                             | print the usage                                                             |

It skips `node_modules`, `.git`, `dist` and `.cache`, and gives the same report on every machine for
the same files:

- pages are read in sorted order;
- findings are sorted by rule, file and line, without the locale;
- a path exists only when every name in it matches the disk's spelling, even on a case-insensitive
  disk.

## `doc-compass.json`

Read from the folder the check runs in. Any other key, or a value of the wrong type, exits `2` and
says what is wrong.

```json
{
  "ban": ["—"],
  "docs": ["docs", { "folder": "plugins/arnaud-zg/docs", "index": "../README.md" }]
}
```

- `docs`: the docs sets to check, in order, at least one. Each is a folder, a `.md` page checked
  alone, or a `{ "folder", "index", "examples", "readme" }` object. `readme` is a README, from the
  project root, that must hold the `📚 Documentation` block; its links are read against the
  `repository` of the nearest `package.json` above it
- `ban`: optional. Strings no page may hold outside code, each non-empty
- `examples`: optional. The folder, from the project root, that holds example files, `examples` when
  left out
- `plain`: optional, `false` when left out. With `true`, the check also prints a `plain:` note per
  sentence that breaks a plain-language rule, when that skill is installed. Tutorials and how-to
  guides use the `strict` level, the other pages `standard`. A note never changes the exit code.
  With `--json`, the notes are a `notes` list beside `findings`

## Exit codes

- `0`: every page holds every rule
- `1`: at least one finding
- `2`: nothing to check: no such folder, no Markdown page, a bad option, or a bad `doc-compass.json`

## Rules

Source of truth: [`scripts/rules.mjs`](../../skills/doc-compass/scripts/rules.mjs).

| Rule         | Reports                                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `indexed`    | a page no chain of links reaches from the index. A link to a folder reaches its `README.md`                                               |
| `resolves`   | a relative link to nothing, or an anchor no heading makes, with GitHub's slugs                                                            |
| `framed`     | a page with no link to the index, or to the `README.md` of a folder above it, in its first 10 lines                                       |
| `superseded` | a line with "Superseded by" and a link, whose target never links back                                                                     |
| `generated`  | a "Generated … from \`source\`" line whose source does not exist, from the current folder                                                 |
| `small`      | a page over 300 lines                                                                                                                     |
| `banned`     | each `--ban` string found outside code blocks, inline code and comments                                                                   |
| `examples`   | a `reference` or `how-to` page linking no example file, or an example no test file names by path                                          |
| `titled`     | a `tutorial.md`, `how-to.md`, `reference.md` or `explanation.md` whose title is not its name, such as `# 🚀 Tutorial`                     |
| `listed`     | a `how-to.md` with two tasks or more whose top does not link every task heading, in order; `Example`, `Next` and `See also` are not tasks |
| `entry`      | a `readme` with no `## 📚 Documentation` block, or one missing a page or the `📜 Changelog` beside it, or linking at another address      |

Links inside code, HTML comments, URLs with a scheme and absolute paths are never checked. A page
whose title ends with `(moved)` is a gravestone, exempt from `indexed` and `framed`.

## Templates

Source of truth: [`templates/`](../../skills/doc-compass/templates/README.md). They form a whole
`docs/` folder and hold as copied. With plain-language installed, they are written at two levels:

| Pages                  | Level                                                |
| ---------------------- | ---------------------------------------------------- |
| Tutorial, how-to steps | `strict`: one action, a verb first, 20 words at most |
| Reference, Explanation | `standard`                                           |

- `README.md`: the index, a routing table, and every page with its time
- `tutorial.md`: one path, each step with "You should see"
- `how-to.md`: one task per section, titled as an imperative
- `reference.md`: tables, each naming its source in code
- `explanation.md`: one principle per heading, and the rules dropped
- `adr/README.md`: the list of decision records
- `adr/ADR-001-record-architecture-decisions.md`: the first record, and the shape of every other
- `gravestone.md`: the page left at an old path

## Example

[`examples/doc-compass/docs/`](../../examples/doc-compass/docs/README.md): a two-page docs set the
check passes. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs it.
