# Their feedback on the draft

**They read aloud and say what they think; you sort it, change the workbook and generate the draft
again.** Each message after a reading is one round. Expect it long, spoken and in any order.

## One round

1. Set the read-aloud step to **In review**. Read both tabs again, and copy any edit or note they
   left in the Draft tab into the workbook.
2. Split the message into points. **Save every point as a row of workbook section 8, Feedback**,
   newest last, before you change anything else. An older workbook has no such section? Add it at
   the end, from the [template](template.md).
3. Fill the four columns: the date, the point **in their own words**, what it is about, and what you
   did. "About" is a dropdown with two options:

   | About                 | The point concerns    | What you do                                                                      |
   | --------------------- | --------------------- | -------------------------------------------------------------------------------- |
   | **This article**      | specific content      | Change that passage, caption or picture in the workbook, and name it in the row. |
   | **How Claude writes** | tone, length or style | Write it as a rule, and apply it to every passage you wrote, in the workbook.    |

   "The second example drags, cut the setup" is about this article. "You explain everything twice"
   is about how Claude writes. A message can hold both.

4. **Unclear point?** Save it, ask one short question about it, and fill the rest of its row from
   the answer.
5. [Generate the Draft tab](draft.md#generate-the-draft-tab), and link the status line to it.
6. Report in a few lines: what changed, and the image placeholders left. Then give the one next
   action: read it again, and say "I am satisfied" once every line is theirs, the highlighted ones
   included.

They only say they have read it? Ask: "Are you satisfied, or what would you change?" Praise or
silence is not a yes.

## Where a change goes

- **Your passage or a heading**: the Linking text. **A caption or a picture**: the Visuals.
- **An accepted passage**: the correction under its box, never the box itself, and its dropdown
  stays on OK, with its estimate. No correction there? Add one, set to OK. **It changes only when a
  point is about it, or when they edited it themselves.** A rule on how you write never touches it.
- **A rule stands for good**: every "How Claude writes" row holds for all you write next, in any
  session, and is offered for LESSONS.md in the last step.

## When they say they are satisfied

1. Feedback in the same message? Do one more round first.
2. A placeholder left? Look again in the repo it names. Still none: it waits or goes, by their
   choice. A point with no answer yet? Ask.
3. In one call, set the read-aloud step to **Done** and "Save and publish" to **Ready**. **Never set
   Ready before they say it.** An older workbook has no Ready? Give that one row the dropdown of the
   [workbook](workbook.md#build-it).
4. Generate the Draft tab a last time, with no highlight: they were told that satisfied covers those
   lines too.
5. A picture came from an open pull request? [Compare it](visuals.md#a-picture-from-a-repo) first.
6. Update the status line and the [scoreboard](scoreboard.md), then [sync](save.md).
