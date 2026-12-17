# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**The call, the six phases, the workbook and the files.** Source of truth:
[`SKILL.md`](../../skills/article-blueprint/SKILL.md) and
[`template.md`](../../skills/article-blueprint/template.md), with its game plan in
[`template-plan.md`](../../skills/article-blueprint/template-plan.md) and its sections 6 to 8 in
[`template-notes.md`](../../skills/article-blueprint/template-notes.md).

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

The **Workbook** tab is a dashboard: one "Do this next" link, the scoreboard, and the chapters with
their status. Each chapter is a tab under it, and only one is open at a time:

| Chapter                   | Sections                                                                          | Steps                      |
| ------------------------- | --------------------------------------------------------------------------------- | -------------------------- |
| 1. Your ideas             | 1. Article blueprint, with the section map · 2. What you said, section by section | Pre-flight, first snapshot |
| 2. Your key sentences     | 3. Writing quests: one box per key passage                                        | Writing quests, exam       |
| 3. Pictures and numbers   | 4. Visuals · 5. Prompts to run, each with its paste zone                          | Measurement prompts, data  |
| 4. Your golden path       | your method, in one box; left out when the article teaches none                   | Golden path                |
| 5. Read aloud and approve | one row to review per part of the draft, and per claim                            | Full draft, read aloud     |
| 6. Create the draft       | the list of what to paste and check                                               | Create the draft           |

Claude's own working tab comes last, **📦 Material for Claude**. You have nothing to do there. It
holds the steps (0. Game plan), 6. Still to verify, 7. Linking text, the whole article in order,
and 8. Feedback, what you said and what Claude did.

| Chapter status        | Means                                                                            |
| --------------------- | -------------------------------------------------------------------------------- |
| Open                  | the one to answer now; say "Chapter done"                                        |
| Closed                | corrected and accepted: you never reopen it, and the draft is still made from it |
| Opens after chapter N | not yet                                                                          |

The first line of every tab but the Draft is a navigation bar:
`🏠 Workbook · Chapter 1 · **Chapter 2** · 📄 Draft`. It is never saved, counted or published.

Claude can prefill a chapter from what you already said. Each answer names its source and waits for
your OK. Once OK, the words that the article takes from it count as yours. What you never said is
marked `(Claude suggestion)`, and never counts as yours.

Once every box is accepted, the same doc gets one more tab, **Draft**, with the full article. It is
generated from the workbook, so every change goes into the workbook first.

| "Done?"   | Means                                                              |
| --------- | ------------------------------------------------------------------ |
| To do     | not finished                                                       |
| In review | you are reviewing the corrections, or giving feedback on the draft |
| Done      | its "Done when" is met                                             |

"Create the draft" has its own three values:

| "Create the draft" | Means                                              |
| ------------------ | -------------------------------------------------- |
| Not ready          | a rule to publish does not hold yet                |
| Ready              | all of them hold, or you decided to publish anyway |
| Done               | you said "draft created"                           |

| Feedback is about | Claude                                                                       |
| ----------------- | ---------------------------------------------------------------------------- |
| This article      | changes that passage in the workbook, then generates the draft again         |
| How Claude writes | saves a rule, applies it to its own passages, and offers it for `LESSONS.md` |

A script counts every number of the scoreboard from the saved files, and stops when a line it needs
is missing. One limit: Claude gives the grades by judgment, and the script only averages them. In
chat, the numbers keep the date of the last sync.

| Scoreboard       | Shows                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------- |
| Quest grade      | the average of your own text and the corrections you picked OK for; green from 8      |
| Pending          | the same average if you picked OK for every correction left, by Claude's own estimate |
| Article progress | the share of steps that are done; the draft created is 100%                           |
| Words            | text, headings, captions and tables, without code, alt text and link addresses        |
| Reading time     | those words at 238 a minute                                                           |
| From you         | the words you wrote or said, out of all of them                                       |

**From you** is your exact words and your answers reworded by AI. The bar also shows the AI text you
reviewed, which does not count, and the rest. The exact words are a lower bound: what you said by
voice or in chat is in no box. A photo's credit, "Photo by … on …", counts on neither side. Before
you review, Claude says what the share becomes if you pick OK everywhere.

| Level          | Asks, on top of the level before                                            |
| -------------- | --------------------------------------------------------------------------- |
| 🥚 Draft       | nothing                                                                     |
| 🐣 Good enough | grade at least 8, words and reading time at least OK, from you at least 60% |
| 🦅 Great       | words and reading time inside the planned range, from you at least 70%      |
| 🏆 Published   | all steps done                                                              |

The rule is the one of [`maturity-score`](https://www.npmjs.com/package/maturity-score). These
levels are editorial defaults, not a standard. Change them in the workbook's blueprint, on the
**Length** line, `3,000-4,000 words (OK from 2,000)`, and the **From you** line,
`ready from 60%, great from 70%`.

## Ready to publish

| Rule                                                  | Checked by     |
| ----------------------------------------------------- | -------------- |
| every quest box is accepted at 8 or more              | a script       |
| at least 60% is from you, or you chose to go on       | a script       |
| the claims Claude wrote are reviewed, 5 at most       | a script       |
| no passage is Not OK                                  | a script       |
| the read-aloud step is done                           | a script       |
| no placeholder is left: cover, pictures, credits      | a script       |
| "Still to verify" has no open line                    | a script       |
| every number has its source or says it is an estimate | Claude, or you |
| each example picture is its repo's current one        | Claude, or you |
| no idea is told twice, and the order holds            | Claude, or you |
| a how-to's method passes a blind test                 | Claude, or you |

## The next step

Every reply ends on one next step: what to do, where, how long, what you will see, and what to write
back. A script picks it from the saved files, always in the
[same order](../../skills/article-blueprint/order.md). When it is Claude's, Claude does it first.

## Scripts

They need Node 22 or later, and nothing else. If your articles repo has `maturity-score` 0.3.0, it
plays the levels; otherwise a built-in rule does, and tests hold the two to the same answers.

| Command                                                                                      | Does                                                                                    | Exit codes                                                                |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `preflight.mjs [<folder>]`                                                                   | reports the repo's checks as ready, missing or note                                     | 0 ready, 1 something missing, 2 no such folder                            |
| `snapshot.mjs <export> [<folder>] [--doc <link>] [--as workbook\|article] [--with <export>]` | joins the chapters, saves them and their pasted JSON, names the level and the next step | 0 done, 1 a paste zone is not JSON, 2 no export to read                   |
| `numbers.mjs <folder>`                                                                       | prints the one next step, the numbers, the level and the rules to publish, as JSON      | 0 printed, 2 a line is missing: the next step is to fix it                |
| `scoreboard.mjs <folder> [--full]`                                                           | prints the scoreboard's code, then only what changed                                    | 0 printed, 2 a line is missing                                            |
| `fix.mjs <folder> <pairs.json\|-> [--asked] [--reads <path>] [--doc <link>]`                 | changes words in both saved files, and prints the batch for the doc                     | 0 done, 1 a text is not there exactly once, 2 a file or a read is missing |
| `approve.mjs <folder> [--stamp] [--said "<words>"]`                                          | records your OK under every passage of the draft                                        | 0 done, 1 something is not OK yet, 2 a value cannot be read               |
| `chapter.mjs <folder> --reads <path> [--doc <link>] [--created]`                             | closes the open chapter, opens the next, and prints the batch for the doc               | 0 done, 1 something is left, 2 a read is missing                          |
| `watermark.mjs --login <login> --logo <x>,<y>,<diameter> --sign <right>,<y>`                 | prints the main picture's watermark and signature, to build into its SVG                | 0 printed, 2 a wrong value                                                |
| `watermark.mjs <source.png> <signed.png> --login <login>`                                    | for a finished picture with no source: adds both to a copy                              | 0 signed, 2 nothing written                                               |
| `contrast.mjs text:<#colour>:<#background> ...`                                              | measures contrast: 4.5:1 for `text`, 3:1 for `large` and `graphic`                      | 0 all hold, 1 one is too weak, 2 a wrong value                            |

To sign a finished picture, `watermark.mjs` also needs an installed Chrome, Chromium or Edge, and a
PNG of 8 bits a channel.

`snapshot.mjs` reads the Draft tab with `--as article`, and the workbook with all its chapters
otherwise. It exits with 2 when a tab is not exported. Are the exports in several files? Add each
other one with `--with`.

## Marks

| Mark                   | Means                                                                     |
| ---------------------- | ------------------------------------------------------------------------- |
| `(Claude suggestion)`  | an idea that did not come from you                                        |
| `Your grade: 5/10`     | the exam's grade of your own text, with the reason                        |
| `Corrected by Claude:` | a highlighted proposal, final only once you pick OK                       |
| highlight, in Draft    | a passage Claude wrote, until you approve it                              |
| `OK · code 3f9a1c2b`   | your OK, tied to the text you read: another text needs a new one          |
| `Live: <link>`         | the post is published, in the "Create the draft" row                      |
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
