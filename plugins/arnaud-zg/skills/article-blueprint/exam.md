# The exam

It runs on the boxes of the [open chapter](chapters.md), when they say `Chapter done`. An older
workbook says `Grade my workbook`, then `Reviewed`.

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
- **The review** is one dropdown: **To review**, **OK**, **Not OK**. Keep the estimate beside it
  after an OK: the quest grade is counted from it.

Then set the writing quests to **In review**, [change the instructions](workbook.md#link-it) to the
review ones, and [update the scoreboard](scoreboard.md). **Every box has a grade line**: without
one, the script stops rather than guess.

## Review

**The person reviews in the doc**, box after box, by the Next links: they set each dropdown to OK or
Not OK, and may add a note beside it. Never ask OK or Not OK box by box in the conversation.

When they say `Chapter done` again, read the doc again and collect every dropdown and note in one
pass:

1. **OK**: the correction is now their text.
2. **Not OK**: they say what is wrong, in [the next part](#go-through-the-not-ok-boxes).
3. **To review**: not reviewed yet. Never count it as accepted.
4. They rewrote the box instead? Grade it again, and correct it only if it still needs it.

Report the three counts first: "6 OK, 2 Not OK, 1 still To review".

## Go through the Not OK boxes

**Never guess what is wrong: ask.** Take the boxes one at a time in the conversation, and finish one
before you open the next:

1. Show the current correction and ask one short question: "What is wrong with it?" A clear note
   beside the dropdown already answers it, so skip the question. A vague one ("meh") does not.
2. Take the answer as new raw material, however long or dictated. Rebuild the passage from their
   points and their words, by [voice.md](voice.md): fix the grammar, keep it simple, add no facts.
3. Check it against the pass bar. If what they added no longer fits, such as 5 sentences for a bar
   of 3, **keep their material and say so**. Never cut it silently.
4. Write the new version in the doc in place of the old correction, highlighted, with a new
   estimate. Set the dropdown back to To review, never to OK: that choice is theirs, in the doc.
5. Go to the next Not OK box. If they stop halfway, the boxes left stay Not OK for next time.

After the last one, update the [scoreboard](scoreboard.md) and the "Do this next" link, which goes
to the first box To review. Then give that link as the single next action.

When the same remark comes back ("simpler"), apply it to every box still To review.

**Nothing is final until they pick OK.** When every correction is OK, set the chapter's steps to
Done together and [close it](chapters.md#open-and-close). After the last chapter with boxes, go
straight on to the [full draft](draft.md).
