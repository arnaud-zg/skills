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
| Article progress | the steps that are Done, and "Save and publish" once its row says `Live:`                                                                        |
| Words            | what is read: text, headings, captions and tables, without code, alt text, placeholders and link addresses                                       |
| Reading time     | those words at 238 a minute                                                                                                                      |
| From you         | the words the person wrote or said, over all the words, rounded down                                                                             |

## From you

The bar always shows its four parts. **Never merge them, and never call reworded text their exact
words**:

1. **Their exact words**: accepted text, in runs of 3 or more words they typed. It is a lower bound,
   because what they said by voice is not always in the doc.
2. **Their answers, reworded by AI**, and accepted.
3. **AI text they reviewed.** It does not count as from them.
4. **AI text not reviewed yet.**

A photo's credit, "Photo by … on …", is in none of them. The rest of its caption counts.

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

1. Save the workbook, then the Draft tab, with [`snapshot.mjs`](save.md#with-a-terminal). Outside an
   articles repo, save them in a temporary folder.
2. Print the widget's code: `node ${CLAUDE_SKILL_DIR}/scripts/scoreboard.mjs <article folder>`.
3. The first time, read the connector's guide on diagrams, create the widget with that code, and
   embed it under the "Numbers counted" line. After that, replace its whole code and publish it.
4. Write the date of the save on that line: `**Numbers counted:** 2030-01-15`.
5. The first time, look at a screenshot: no label touches another, and the five boxes have five
   colours. Two look alike? Change the number in `categorical-5`, `categorical-3` or
   `categorical-2`.

Do it **after each exam round, each time a step changes and each time the draft is generated**.

**Without a terminal**, change nothing: the numbers keep their last value and their date. Say: "The
scoreboard shows the numbers of <date>. They refresh at the next sync in Claude Code."
