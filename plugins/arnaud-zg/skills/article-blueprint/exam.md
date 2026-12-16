# The exam

**Claude grades and corrects; the person says OK or Not OK.** Their own text stays in its box, as
they wrote it. It takes as many rounds as it needs.

## Grade

1. Grade every box out of 10 against its pass bar. **The pass mark is 8/10.** A paste zone has no
   grade: it holds the JSON its prompt asks for, or it is a redo.
2. Grade the person's own text, never a correction. Be honest: a low grade with a precise reason
   helps more than a kind one.
3. If a pass bar cannot be met, the bar is wrong. Say so, fix it, and do not count it against them.

## Write it under each box

Keep these labels word for word, because the scripts read them. The grade goes above the box, the
correction between the box and its Next link:

```markdown
**Your answer.** Pass bar: 3 sentences, one real moment.

**Your grade: 5/10 (pass is 8/10).** It has 6 sentences, and no real moment.

> <their text, untouched>

**Corrected by Claude:** To review

> <the corrected version, highlighted>

**Next:** [Quest 2: the cost](#quest-2)
```

- **The reason** is one line: every part of the bar that is missed, and nothing else.
- **The correction** meets the bar with their words and their material, from the box and from
  section 2. It adds no fact. A box that passes only gets its language fixed.
- **Say where it is mostly your wording**, and what you cut from theirs. Ask about any point where
  the box and the interview disagree.
- **The review** is one dropdown: **To review**, **OK**, **Not OK**.

Then set the writing quests to **In review**, [change the instructions](workbook.md#link-it) to the
review ones, and [update the scoreboard](scoreboard.md).

## Each round

When they say `Reviewed`, read the doc again:

- **OK**: the corrected version is now their text.
- **Not OK**: use their reason, or ask for it in one question, then write a new correction and set
  it back to To review. If they rewrote the box instead, grade it again.
- **To review**: link to the first one left.

**Nothing is final until they pick OK.** When every correction is OK and every paste zone holds its
JSON, set the writing quests and the exam to Done together.
