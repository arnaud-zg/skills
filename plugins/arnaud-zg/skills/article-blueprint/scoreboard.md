# The scoreboard

**One level and five big coloured boxes at the top of the workbook: quest grade, article progress,
words, reading time and from you.** They say where things stand before a word is read. It is a
drawing (a widget) because a table cell in a Claude Doc holds no heading, so its numbers stay small.

## Where the numbers come from

**A script counts every number from the saved `workbook.md` and `article.md`. Never type, estimate
or correct one yourself.** The same files always give the same numbers. A value it cannot read stops
it, with the name of the missing line: fix that line in the doc, save, and run it again.

**One limit, to say when you show the grade: you gave the grades in the boxes, by judgment.** The
script only reads and averages them. The pending grade is your own estimate of your corrections.

| Box              | Is                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Quest grade      | the average. An OK'd correction counts for its estimate, or for 8 at least if that is gone; any other box for the person's own text. Red under 8 |
| Article progress | the steps that are Done. The lessons do not count: the draft created is 100%                                                                     |
| Words            | what is read: text, headings, captions and tables, without code, alt text, placeholders and link addresses                                       |
| Reading time     | those words at 238 a minute                                                                                                                      |
| From you         | the words the person wrote or said, over all the words, rounded down                                                                             |

## From you

Four parts, never merged: **their exact words**, in runs of 3 or more they typed (a lower bound:
what they said by voice is not always in the doc), **their answers reworded by AI**, **AI text they
reviewed**, which is never theirs, and **AI text not reviewed yet**. A photo's credit, "Photo by …
on …", is in none of them.

## Levels

They follow the npm package `maturity-score`: a level is reached when its quests and those of the
levels below are met. The line at the top shows the next one, such as
`🥚 Draft ▰▰▰▱ 3/4 · next: From you`.

| Level          | Asks                                                                              |
| -------------- | --------------------------------------------------------------------------------- |
| 🥚 Draft       | nothing                                                                           |
| 🐣 Good enough | quest grade at least 8, words and reading time at least OK, from you at least 60% |
| 🦅 Great       | words and reading time inside the planned range, from you at least 70%            |
| 🏆 Published   | all steps done                                                                    |

**These are editorial defaults, not a standard.** The person changes them on two lines of the
blueprint: `**Length:** 3,000-4,000 words (OK from 2,000)` (OK is half of the low end otherwise) and
`**From you:** ready from 60%, great from 70%`. They are **never a reason to pad the article**.

## Fill it in

1. Save the workbook, then the Draft tab, with [`snapshot.mjs`](save.md#with-a-terminal). Already
   saved by another script? Go on.
2. Run `node ${CLAUDE_SKILL_DIR}/scripts/scoreboard.mjs <article folder>`.
   - **The first time** it prints the widget's code. Create the widget with it, by the connector's
     guide on diagrams, and embed it under the "Numbers counted" line. Look at a screenshot: no
     label touches another, and the five boxes have five colours.
   - **After that** it prints two payloads, one a line: only what changed, then `publish`. Send them
     in that order. Nothing printed? No number changed. An edit is refused? Run it with `--full`,
     and replace the whole code.
3. Write the date of the save: `**Numbers counted:** 2030-01-15`.

Do it after each exam round, each step that changes and each new draft.

**Without a terminal**, change nothing. Say: "The scoreboard shows the numbers of <date>. They
refresh at the next sync in Claude Code."
