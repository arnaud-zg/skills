# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**The call, the six phases, the workbook and the files.** Source of truth:
[`SKILL.md`](../../skills/article-blueprint/SKILL.md) and
[`template.md`](../../skills/article-blueprint/template.md).

## Call

| Form                                           | Where                    |
| ---------------------------------------------- | ------------------------ |
| `/arnaud-zg:article-blueprint <link or idea>`  | Claude Code plugin       |
| `/article-blueprint <link or idea>`            | installed via skills CLI |
| "Use article-blueprint", then the idea or link | Claude chat              |

## Phases

| Phase            | Ends when                                          | Saves         |
| ---------------- | -------------------------------------------------- | ------------- |
| 1. Pre-flight    | the connector, the repo and the time box are ready |               |
| 2. Interview     | the list of gaps has been gone through             |               |
| 3. Workbook      | the Claude Doc is built                            | `workbook.md` |
| 4. Exam          | every correction is OK and every paste zone passes |               |
| 5. Fill the gaps | you agree with every highlighted line              | `article.md`  |
| 6. Lessons       | your three answers are recorded                    | `LESSONS.md`  |

## Workbook

Every new workbook has the same seven sections, in this order:

| Section                              | Holds                                               |
| ------------------------------------ | --------------------------------------------------- |
| 0. Game plan                         | the status line, the scoreboard and the ten steps   |
| 1. Article blueprint                 | title, platform, audience, voice, section order     |
| 2. What you said, section by section | your own words                                      |
| 3. Writing quests                    | one box per key passage, each ending on a Next link |
| 4. Visuals                           | what each one shows, and its format                 |
| 5. Prompts to run                    | one prompt per number, each with its paste zone     |
| 6. Still to verify                   | claims with no proof yet                            |

Once every box is accepted, the same doc gets a second tab, **Draft**, with the full article.

| "Done?"   | Means                                                         |
| --------- | ------------------------------------------------------------- |
| To do     | not finished                                                  |
| In review | the quests are written, and you are reviewing the corrections |
| Done      | its "Done when" is met                                        |

| Scoreboard       | Shows                                                                                 | Colour                    |
| ---------------- | ------------------------------------------------------------------------------------- | ------------------------- |
| Quest grade      | the average grade of your own text and the corrections you picked OK for              | red under 8, green from 8 |
| Pending          | the same average if you picked OK for every correction left, by Claude's own estimate | a lighter green           |
| Article progress | the share of steps that are Done                                                      | blue                      |

A box passes when your own grade is 8 or more, or when you picked OK for its correction.

## Scripts

They need Node 22 or later, and nothing else.

| Command                                                                      | Does                                                                                  | Exit codes                                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `preflight.mjs [<folder>]`                                                   | reports the repo's checks as ready, missing or note                                   | 0 ready, 1 something missing, 2 no such folder          |
| `snapshot.mjs <export> [<folder>] [--doc <link>] [--as workbook\|article]`   | saves the export and its pasted JSON, names the scoreboard's values and the next step | 0 done, 1 a paste zone is not JSON, 2 no export to read |
| `scoreboard.mjs --done <n>/<n> [--grade <n> --pass <n>/<n> [--pending <n>]]` | prints the scoreboard's code                                                          | 0 printed, 2 a wrong value                              |

`snapshot.mjs` reads the Draft tab with `--as article`, and the workbook tab otherwise. It exits
with 2 when only the other tab was exported.

## Marks

| Mark                   | Means                                               |
| ---------------------- | --------------------------------------------------- |
| `(Claude suggestion)`  | an idea that did not come from you                  |
| `Your grade: 5/10`     | the exam's grade of your own text, with the reason  |
| `Corrected by Claude:` | a highlighted proposal, final only once you pick OK |
| highlight, in Draft    | a paragraph or bullet Claude wrote, until you agree |
| `[Claude]`             | the same, where a highlight is not possible         |
| `[Image to add: …]`    | an image still missing from the draft               |
| estimate, impression   | a claim with no measured number behind it           |

## Files

Your repo's own rules win. Without any:

```text
articles/
├── LESSONS.md
└── <yyyy-mm>-<slug>/
    ├── workbook.md
    ├── article.md
    ├── assets/    # visuals and cover
    └── data/      # JSON results of the measurement prompts
```

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one prompt, before
anyone fills them. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts)
checks that each holds every field of the template.
