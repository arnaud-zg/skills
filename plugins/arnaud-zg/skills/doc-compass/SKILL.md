---
name: doc-compass
description:
  Diataxis documentation. Creates a docs set from templates (tutorial, how-to, reference,
  explanation, decision records), sorts content into the right quadrant, keeps the docs true as the
  code changes, and checks them for orphan pages, broken links and anchors, and decisions superseded
  one way only. Use when creating, reorganising or updating docs, when asked "where should this doc
  go", "document this feature", "our docs are stale" or "check the docs", or after a change a user
  of the code will see.
argument-hint: "[create|place|maintain|audit] [<docs folder>]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/check-docs.mjs *)
---

# Doc Compass

**Every reader arrives with one need, and each page answers exactly one.** Diataxis names four:

|             | The reader is studying | The reader is working  |
| ----------- | ---------------------- | ---------------------- |
| **Doing**   | 🚀 Tutorial: learn     | 🛠️ How-to: get it done |
| **Knowing** | 💡 Explanation: why    | 📖 Reference: look up  |

A page that serves two needs serves neither (why: E-04). Each page is titled by its name above, and
every set and README is framed alike. Inside the frame, each piece of content takes the form it
needs (steps, table, diagram, code, prose), as [write.md](write.md) says. Decisions get their own
records, linked from the explanation.

`${CLAUDE_SKILL_DIR}` is this skill's folder. Claude Code sets it; in another agent, use the folder
that holds this file.

## Pick the verb

| The person wants to…                            | Read                       |
| ----------------------------------------------- | -------------------------- |
| start docs from nothing, or rebuild a messy set | [create.md](create.md)     |
| know where a piece of content goes              | [place.md](place.md)       |
| update the docs after a code change             | [maintain.md](maintain.md) |
| check the docs, or find out why they feel stale | [audit.md](audit.md)       |

With no verb, ask which one, or infer it from the request. Every verb ends with the check.

## Check

```sh
node ${CLAUDE_SKILL_DIR}/scripts/check-docs.mjs [<folder> [--index <page>] | <page.md>] [--ban <text>]... [--json]
```

- With no folder it checks what `doc-compass.json` lists, or `docs/` when there is none. A `.md`
  page in place of a folder is checked alone, such as a README beside notes that are not docs:

  ```json
  { "ban": ["—"], "docs": ["docs", { "folder": "docs/kit", "readme": "packages/kit/README.md" }] }
  ```

- A project that will run the check again gets that file, so every run checks the same sets.
- It exits 0 when the docs hold, 1 on a finding, and 2 when there is nothing to check.

Eleven rules: `indexed`, `resolves`, `framed`, `superseded`, `generated`, `small`, `banned`,
`examples`, `titled`, `listed` and `entry`. What each says and how to fix it is in
[audit.md](audit.md#the-rules).

Show the findings as printed: each has a file, a line and its fix. Fix them, run the check again,
and stop at exit 0. **Never relax a rule or drop a page from the check to make the docs pass.** A
clean check says nothing about the [guards](guards.md).

## Map

- [create.md](create.md), [place.md](place.md), [maintain.md](maintain.md), [audit.md](audit.md):
  one page per verb.
- [write.md](write.md): read before writing any page: the form, the shape and the voice.
- [guards.md](guards.md): read before writing any page, for what no check can see.
- [evidence.md](evidence.md): read when asked what a rule or guard was paid for.
- [research.md](research.md): read when asked what the writing guide stands on.
- `templates/`: copy as `docs/` to start. Every page there already holds.
