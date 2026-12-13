# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [👁️ glance-first](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**4 targets, one brief, the same check.**

| Ask for…               | Target           | Pictures         |
| ---------------------- | ---------------- | ---------------- |
| _the PR description_   | `pr-description` | Mermaid, tables  |
| _an artifact page_     | `artifact`       | Mermaid, tables  |
| _it in the terminal_   | `terminal`       | tables, 100 cols |
| _a Markdown file at …_ | `markdown`       | Mermaid, tables  |

- [Write a pull request description](#write-a-pull-request-description)
- [Publish a page](#publish-a-page)
- [Show who owns what](#show-who-owns-what)
- [Print it in the terminal](#print-it-in-the-terminal)
- [Write a Markdown file](#write-a-markdown-file)
- [Present work with no figure in it](#present-work-with-no-figure-in-it)
- [Check a brief by hand](#check-a-brief-by-hand)

## Write a pull request description

Ask _write the PR description for this branch_.

1. The skill reads the repository's pull request template and its agent instructions file.
2. It writes their sections, banned characters and footer into the brief's `convention`, which the
   check holds.
3. It prints the body. Posting it is yours.

## Publish a page

Ask for an _artifact page_. It starts from `adapters/report-template.html`, and each part of the
brief takes its own form:

| In the brief | On the page                         |
| ------------ | ----------------------------------- |
| numbers      | one ruled strip                     |
| goals        | a ladder                            |
| steps        | a dataflow with their owners        |
| interfaces   | a ports table                       |
| each comment | a readable sheet with a Copy button |

A revision republishes to the same address. The rules the page follows are in
[`domain/design.md`](../../skills/glance-first/domain/design.md).

## Show who owns what

Give the brief a `people` list, `{name, role, avatar}`, 6 at most. Each owner's card shows their
avatar, or initials when there is none, and unowned work gets one dashed empty avatar.

The avatar is a picture address, never an email. When the host's page cannot load outside pictures,
embed it as a data address.

## Print it in the terminal

Ask for it _in the terminal_. Charts are refused there. So each picture is a table that fits 100
columns, and the numbers sit on one line.

## Write a Markdown file

Ask for it _as a Markdown file at `<path>`_. The skill never picks a folder, and runs the
repository's formatter on the file.

## Present work with no figure in it

The brief's `numbers` is then `[]`, on purpose. The check refuses a missing field, so an empty list
says nobody forgot.

## Check a brief by hand

```sh
node plugins/arnaud-zg/skills/glance-first/scripts/check-brief.mjs brief.json
```

It exits 0 on `BRIEF OK`, 1 on a finding, 2 when no path is given.

## Example

[`examples/glance-first/brief.json`](../../examples/glance-first/brief.json): a brief the check
prints `BRIEF OK` for. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts)
runs it.
