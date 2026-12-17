# Their feedback on the draft

**Once [the words are theirs](review.md), they read aloud and say what they think; you sort it,
change the workbook and generate the draft again.** Each message after a reading is one round.
Expect it long, spoken and in any order.

## One round

1. Set the read-aloud step to **In review**. Read both tabs again, and copy any edit or note they
   left in the Draft tab into the workbook.
2. Split the message into points. **Save every point as a row of section 8, Feedback**, newest last,
   before you change anything else: the date, the point **in their own words**, what it is about,
   and what you did. "About" has two options, and a message can hold both:
   - **This article**: "The second example drags". Change that passage, caption or picture.
   - **How Claude writes**: "You explain everything twice". Write it as a rule, and apply it to
     every passage you wrote.
3. **Unclear point?** Save it, ask one short question about it, and fill its row from the answer.
4. [Generate the Draft tab](draft.md#generate-the-draft-tab), and link "Do this next" to it.
5. Report in a few lines: what changed, and the image placeholders left. End on the
   [next step](next-step.md): most often, read it again.

They picked Not OK in [a row](chapters.md#prefill)? It is a point too. They only say they have read
it? Ask: "Are you satisfied, or what would you change?" Praise or silence is not a yes.

## Many small corrections in a row

Most of the reading aloud is this: one remark, one sentence. Each one takes a minute, not a round.

1. **Make the smallest change that answers the remark.** It can be read in two ways? Keep the
   example and make it clearer, never another one: "more explicit" asks for the same thing, said
   better.
2. It is code? [Run it](draft.md#code-and-facts) first.
3. Change it everywhere in one run, with the old and the new text as pairs:

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/fix.mjs <article folder> - --asked --reads <path> --doc <link> <<'PAIRS'
   [{ "old": "a slow train", "new": "a late train" }]
   PAIRS
   ```

   It writes both saved files, or neither, then prints one batch for both tabs: send it as it is.
   `--asked` keeps their OK, because they asked for these words. Your own idea? Leave it out: the
   passage goes back to To review.

4. Commit and push. Update the scoreboard once, at the end of the series.
5. Reply in two or three lines: the new sentence, then the next step, "go on reading from …".

A rule on how you write still gets its Feedback row. A new paragraph or a new order is a round. In
chat, change the material tab and the Draft in one call.

## When they comment in the Draft tab

A comment is a point too, so it gets its row.

1. Read **every** open thread before you change anything.
2. Fix the workbook first, then the same text in the Draft tab.
3. Set each part whose text changed back to To review: its row of the open chapter, and its passage.
   A paragraph was replaced? [Point its links](draft.md#link-the-review-chapter) to the new one.
4. Then resolve the threads, one by one, **only if the person asked you to**. Not asked? Answer in
   the thread what you changed, and leave it open.

**Before they review again, say the share to expect**: `fromYou.ifAllOk`, from
[the script](review.md#the-share-if-all-is-ok).

## When it is about the shape

"You say it twice", "I got lost", "it is all over the place", "every paragraph looks the same":
**never patch the passages they quote.** Save the points as rows, then:

1. Rework the [section map](shape.md#the-section-map), or write it if there is none, and ask for
   their yes.
2. Set the full draft step back to **To do**, and the shape line of section 6 to `To check`.
3. Write the linking text again by the new map, then
   [read the whole article](shape.md#read-the-whole-article).

Their feedback only names words, round after round? Ask once about the order, what comes twice and
the length of the paragraphs.

## Where a change goes

- **Your passage or a heading**: the Linking text. **Any change sets its review back to To review**
  and removes its code. **A caption or a picture**: the Visuals.
- **An accepted passage**: the correction under its box, never the box itself, and its dropdown
  stays on OK, with its estimate. No correction there? Add one, set to OK. **It changes only when a
  point is about it, or when they edited it themselves, or said yes to a
  [move](shape.md#read-the-whole-article).** A rule on how you write never touches it.
- **A rule stands for good**: every "How Claude writes" row holds for all you write next, in any
  session, and is offered for LESSONS.md in the last step.

## When every part is OK, or they say they are satisfied

1. Feedback in the same message? Do one more round first. A placeholder left? It waits or goes, by
   their choice.
2. [Record their OK](review.md#the-record), then [close the chapter](chapters.md#open-and-close).
   "Looks good" in the conversation is no OK: ask them to pick it in the table.
3. A picture came from an open pull request? [Compare it](visuals.md#a-picture-from-a-repo).
