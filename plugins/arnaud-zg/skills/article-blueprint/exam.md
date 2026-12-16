# The exam

**Claude grades and corrects; the person says OK or Not OK.** Their own text stays in its box, as
they wrote it. It takes as many rounds as it needs.

## Grade

1. Grade every box out of 10 against its pass bar. **The pass mark is 8/10.** A paste zone has no
   grade: it holds the JSON its prompt asks for, or it is a redo.
2. Grade the person's own text. Be honest: a low grade with a precise reason helps more than a kind
   one.
3. If a pass bar cannot be met, the bar is wrong. Say so, fix it, and do not count it against them.

## Write it under each box

Keep these labels word for word, because the scripts read them. The grade goes above the box, the
correction between the box and its Next link:

```markdown
**Your answer.** Pass bar: 3 sentences, one real moment.

**Your grade: 5/10 (pass is 8/10).** It has 6 sentences, and no real moment.

> <their text, untouched>

**Corrected by Claude:** To review · 9/10 if accepted

> <the corrected version, highlighted>

**Next:** [Quest 2: the cost](#quest-2)
```

- **The reason** is one line: every part of the bar that is missed, and nothing else.
- **The correction** meets the bar with their words and their material, from the box and from
  section 2, written by [voice.md](voice.md): simple and told as a story from the first version. A
  box that passes only gets its language fixed.
- **`9/10 if accepted`** is your estimate of the correction against the same bar. Tell them it is
  your own estimate of your own text, not a second opinion.
- **Say where it is mostly your wording**, and what you cut from theirs. Ask about any point where
  the box and the interview disagree.
- **The review** is one dropdown: **To review**, **OK**, **Not OK**.

Then set the writing quests to **In review**, [change the instructions](workbook.md#link-it) to the
review ones, and [update the scoreboard](scoreboard.md).

## Review

**The person reviews in the doc**, box after box, by the Next links: they set each dropdown to OK or
Not OK, and may add a note beside it. Never ask OK or Not OK box by box in the conversation.

When they say `Reviewed`, read the doc again and collect every dropdown and note in one pass:

1. **OK**: the correction is now their text.
2. **Not OK**: say what is wrong, from their note, or by your own reading marked "my guess". Write a
   new version and set the box back to To review. Ask a question only when you cannot tell what to
   change.
3. **To review**: list it as not reviewed yet. Never count it as accepted.
4. They rewrote the box instead? Grade it again, and correct it only if it still needs it.

In the conversation, report only the Not OK boxes and the ones not reviewed yet. Then update the
[scoreboard](scoreboard.md), the status line and its Next link, which goes to the first box To
review. When the same remark comes back ("simpler"), apply it to every box still waiting.

**Nothing is final until they pick OK.** When every correction is OK and every paste zone holds its
JSON, set the writing quests and the exam to Done together.
