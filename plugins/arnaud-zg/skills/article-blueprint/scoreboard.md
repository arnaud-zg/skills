# The scoreboard

**Two big coloured boxes at the top of the workbook: the quest grade and the article's progress.**
They say where things stand before a word is read. It is a drawing (a widget) because a table cell
in a Claude Doc holds no heading, so its numbers stay small.

## Values

| Value            | Is                                                                                                                                                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `__GRADE__`      | the average grade, to one decimal: an OK'd correction counts for its estimate, any other box for the person's own text. An OK with no estimate left counts for 8, or for their own grade if higher. 0 before the exam |
| `__PENDING__`    | the same average if every correction To review became OK                                                                                                                                                              |
| `__GRADE_TEXT__` | that grade and `/10`, or `–` before the exam                                                                                                                                                                          |
| `__TONE__`       | `status-critical` (red) under 8, `status-good` (green) from 8, `axis` before the exam                                                                                                                                 |
| `__NOTE__`       | `Not good enough yet: 2 of 11 boxes pass`, `All 11 boxes pass`, or `Not graded yet`                                                                                                                                   |
| `__DONE__`       | the steps that are Done, and "Save and publish" once its row says `Live:`. Ready alone does not count                                                                                                                 |
| `__STEPS__`      | the steps of the game plan                                                                                                                                                                                            |
| `__PERCENT__`    | done steps out of all steps, rounded                                                                                                                                                                                  |

A box passes when its grade is 8 or more, or when its correction is OK.

**The pending grade is your own estimate** of your corrections against the pass bars. Say so when
you show it. The big number only moves when the person writes or accepts.

**With a terminal**, let the scripts count. `snapshot.mjs <export> --doc <link>` ends on a
`Scoreboard:` line; give what follows it to this one, which prints the code:

```sh
node ${CLAUDE_SKILL_DIR}/scripts/scoreboard.mjs --grade 5.1 --pass 2/11 --done 4/10 --pending 8.6
```

Without one, replace each value by hand in the code of [scoreboard.txt](scoreboard.txt). Nothing
pending? Delete the two lines that hold `__PENDING__`.

## Place it and keep it true

1. Read the connector's guide on diagrams first. Create the widget with the code, and embed it right
   under the "Saved" line.
2. Look at a screenshot of it once.
3. **After each exam round and each step done**, find the widget by its embed, replace its whole
   code and publish it. It never updates by itself.
