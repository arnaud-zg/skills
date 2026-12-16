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
| "Continue this workbook: <link>"               | both, at any time        |
| "Sync my article", with the link               | Claude Code              |

## Phases

Each step that turns Done is synced to your repo, when there is a terminal.

| Phase            | Ends when                                          | Adds          |
| ---------------- | -------------------------------------------------- | ------------- |
| 1. Pre-flight    | the connector, the repo and the time box are ready |               |
| 2. Interview     | the list of gaps has been gone through             |               |
| 3. Workbook      | the Claude Doc is built                            | `workbook.md` |
| 4. Exam          | every correction is OK and every paste zone passes |               |
| 5. Fill the gaps | you say you are satisfied with the draft           | `article.md`  |
| 6. Lessons       | your three answers are recorded                    | `LESSONS.md`  |

## Workbook

Every new workbook has the same nine sections, in this order:

| Section                              | Holds                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| 0. Game plan                         | the status line, how to continue, what is saved, the scoreboard and the ten steps |
| 1. Article blueprint                 | title, platform, audience, voice, section order                                   |
| 2. What you said, section by section | your own words                                                                    |
| 3. Writing quests                    | one box per key passage, each ending on a Next link                               |
| 4. Visuals                           | what each one shows, then the final picture and its caption                       |
| 5. Prompts to run                    | one prompt per number, each with its paste zone                                   |
| 6. Still to verify                   | claims with no proof yet                                                          |
| 7. Linking text                      | the whole article in order: headings, Claude's passages, and where yours go       |
| 8. Feedback                          | what you said after each reading, and what Claude did                             |

Once every box is accepted, the same doc gets a second tab, **Draft**, with the full article. It is
generated from the workbook, so every change goes into the workbook first.

| "Done?"   | Means                                                              |
| --------- | ------------------------------------------------------------------ |
| To do     | not finished                                                       |
| In review | you are reviewing the corrections, or giving feedback on the draft |
| Done      | its "Done when" is met                                             |

"Save and publish" has its own two values:

| "Save and publish" | Means                                                  |
| ------------------ | ------------------------------------------------------ |
| Not ready          | you have not said you are satisfied with the draft     |
| Ready              | you said it, so the article can be saved and published |

| Feedback is about | Claude                                                                       |
| ----------------- | ---------------------------------------------------------------------------- |
| This article      | changes that passage in the workbook, then generates the draft again         |
| How Claude writes | saves a rule, applies it to its own passages, and offers it for `LESSONS.md` |

| Scoreboard       | Shows                                                                                                                       | Colour                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Quest grade      | the average grade of your own text and the corrections you picked OK for. An OK with no estimate left counts for 8 at least | red under 8, green from 8 |
| Pending          | the same average if you picked OK for every correction left, by Claude's own estimate                                       | a lighter green           |
| Article progress | the share of steps that are done; "Save and publish" counts once the post is live                                           | blue                      |
| Words            | the draft's words: text, headings and tables, without code, alt text and link addresses                                     | its own                   |
| Reading time     | those words at 238 a minute                                                                                                 | its own                   |

A box passes when your own grade is 8 or more, or when you picked OK for its correction.

| Length verdict | Default                                 | For 3,000-4,000 words           |
| -------------- | --------------------------------------- | ------------------------------- |
| Not enough     | under half of the range's low end       | under 1,500                     |
| Good enough    | from there, the "OK" tick               | from 1,500, or 6 min            |
| Great          | the range itself, from the "great" tick | 3,000 to 4,000, or 13 to 17 min |
| Too long       | above its high end, where the bar stops | above 4,000                     |

These levels are editorial defaults, not a standard. Change them on the **Length** line of the
workbook's blueprint: `3,000-4,000 words (OK from 2,000)`.

## Scripts

They need Node 22 or later, and nothing else.

| Command                                                                                                                  | Does                                                                                  | Exit codes                                              |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `preflight.mjs [<folder>]`                                                                                               | reports the repo's checks as ready, missing or note                                   | 0 ready, 1 something missing, 2 no such folder          |
| `snapshot.mjs <export> [<folder>] [--doc <link>] [--as workbook\|article]`                                               | saves the export and its pasted JSON, names the scoreboard's values and the next step | 0 done, 1 a paste zone is not JSON, 2 no export to read |
| `scoreboard.mjs --done <n>/<n> [--grade <n> --pass <n>/<n> [--pending <n>]] [--words <n>] [--length <n>-<n> [--ok <n>]]` | prints the scoreboard's code                                                          | 0 printed, 2 a wrong value                              |
| `watermark.mjs --login <login> --logo <x>,<y>,<diameter> --sign <right>,<y>`                                             | prints the main picture's watermark and signature, to build into its SVG              | 0 printed, 2 a wrong value                              |
| `watermark.mjs <source.png> <signed.png> --login <login>`                                                                | for a finished picture with no source: adds both to a copy                            | 0 signed, 2 nothing written                             |
| `contrast.mjs text:<#colour>:<#background> ...`                                                                          | measures contrast: 4.5:1 for `text`, 3:1 for `large` and `graphic`                    | 0 all hold, 1 one is too weak, 2 a wrong value          |

To sign a finished picture, `watermark.mjs` also needs an installed Chrome, Chromium or Edge, and a
PNG of 8 bits a channel.

`snapshot.mjs` reads the Draft tab with `--as article`, and the workbook tab otherwise. It exits
with 2 when only the other tab was exported.

## Marks

| Mark                   | Means                                                                     |
| ---------------------- | ------------------------------------------------------------------------- |
| `(Claude suggestion)`  | an idea that did not come from you                                        |
| `Your grade: 5/10`     | the exam's grade of your own text, with the reason                        |
| `Corrected by Claude:` | a highlighted proposal, final only once you pick OK                       |
| highlight, in Draft    | a passage Claude wrote, until you are satisfied                           |
| `Live: <link>`         | the post is published, in the "Save and publish" row                      |
| `[Claude]`             | the same, where a highlight is not possible                               |
| `[Image to add: …]`    | an image still missing from the draft, or waiting in the repo it names    |
| `To sign`              | the main picture has no watermark yet, until the next sync in Claude Code |
| estimate, impression   | a claim with no measured number behind it                                 |

## Files

Your repo's own rules win. Without any:

```text
articles/
├── LESSONS.md
└── <yyyy-mm>-<slug>/
    ├── workbook.md
    ├── article.md
    ├── assets/    # visuals and cover, the ones to publish
    ├── sources/   # the drawings they are made from, not published
    └── data/      # JSON results of the measurement prompts
```

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one prompt, before
anyone fills them. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts)
checks that each holds every field of the template.
