# The scoreboard

**Four big coloured boxes at the top of the workbook: the quest grade, the article's progress, its
words and its reading time.** They say where things stand before a word is read. It is a drawing (a
widget) because a table cell in a Claude Doc holds no heading, so its numbers stay small.

## Values

| Value                                                | Is                                                                                                                                                                                                                    |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `__GRADE__`                                          | the average grade, to one decimal: an OK'd correction counts for its estimate, any other box for the person's own text. An OK with no estimate left counts for 8, or for their own grade if higher. 0 before the exam |
| `__PENDING__`                                        | the same average if every correction To review became OK                                                                                                                                                              |
| `__GRADE_TEXT__`                                     | that grade and `/10`, or `–` before the exam                                                                                                                                                                          |
| `__TONE__`                                           | `status-critical` (red) under 8, `status-good` (green) from 8, `axis` before the exam                                                                                                                                 |
| `__NOTE__`                                           | `Not good enough yet: 2 of 11 boxes pass`, `All 11 boxes pass`, or `Not graded yet`                                                                                                                                   |
| `__DONE__`                                           | the steps that are Done, and "Save and publish" once its row says `Live:`. Ready alone does not count                                                                                                                 |
| `__STEPS__`                                          | the steps of the game plan                                                                                                                                                                                            |
| `__PERCENT__`                                        | done steps out of all steps, rounded                                                                                                                                                                                  |
| `__WORDS__`, `__WORDS_TEXT__`                        | the draft's words, as `2140` and `2,140`. 0 before there is a draft                                                                                                                                                   |
| `__OK__`, `__GREAT__`, `__END__`                     | the levels, as plain numbers: `1500`, `3000` and the range's high end, `4000`. No high end? `__END__` is great                                                                                                        |
| `__OK_TEXT__`, `__GREAT_TEXT__`                      | the same levels as `1,500` and `3,000`                                                                                                                                                                                |
| `__MINUTES__`, `__OK_MINUTES__`, `__GREAT_MINUTES__` | those words divided by 238, rounded: `9`, `6`, `13`                                                                                                                                                                   |
| `__WORDS_NOTE__`, `__MINUTES_NOTE__`                 | the verdict, below                                                                                                                                                                                                    |

A box passes when its grade is 8 or more, or when its correction is OK.

**The pending grade is your own estimate** of your corrections against the pass bars. Say so when
you show it. The big number only moves when the person writes or accepts.

## The length

Count what is read: text, headings, captions and tables. Leave out code blocks, alt text, picture
placeholders and link addresses.

| Verdict     | For 3,000-4,000 words | The notes say                                                                      |
| ----------- | --------------------- | ---------------------------------------------------------------------------------- |
| Not enough  | under 1,500           | `Not enough. 300 more words for OK`, `Not enough. About 1 more min for OK`         |
| Good enough | from 1,500            | `Good enough. 860 more words for great`, `Good enough. About 4 more min for great` |
| Great       | 3,000 to 4,000        | `Great`                                                                            |
| Too long    | above 4,000           | `Too long by 500 words`, `Too long by about 2 min`                                 |

Before a draft, both notes say `No draft yet`. **The levels are editorial defaults, not a
standard**: OK is half of the range's low end, and great is the range. The person changes them on
the blueprint's Length line, such as `3,000-4,000 words (OK from 2,000)`. They inform; they are
**never a reason to pad the article**.

## Fill it in

**With a terminal**, let the scripts count. `snapshot.mjs <export> <article folder> --doc <link>`,
run for the workbook and then with `--as article` for the Draft tab, ends on a `Scoreboard:` line.
Give what follows it to this one, which prints the code:

```sh
node ${CLAUDE_SKILL_DIR}/scripts/scoreboard.mjs --grade 5.1 --pass 2/11 --done 4/10 --pending 8.6 \
  --words 2140 --length 3000-4000 --ok 1500
```

Without one, replace each value by hand in the code of [scoreboard.txt](scoreboard.txt). Nothing
pending? Delete the two lines that hold `__PENDING__`. No length in the blueprint? Delete those that
hold `__OK` or `__GREAT`, put 1 for `__END__`, and say `No length planned yet`. Count the Draft tab
section by section and add up; if you can run code, count with it.

## Place it and keep it true

1. Read the connector's guide on diagrams first. Create the widget with the code, and embed it right
   under the "Saved" line.
2. Look at a screenshot of it once: no label touches a number, and the four boxes have four colours.
   Two look alike? Change the number in `categorical-5` or `categorical-3`.
3. **After each exam round, each time a step changes and each time the draft is generated**, find
   the widget by its embed, replace its whole code and publish it. It never updates by itself.
