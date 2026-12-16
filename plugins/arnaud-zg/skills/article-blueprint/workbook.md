# The workbook

**Every new workbook is one Claude Doc built from [template.md](template.md), and from nothing
else.** Same format each time: the person jumps from link to link without thinking, and the scripts
can read it.

## Build it

1. Copy the template into a new Claude Doc, with their words from the interview: the dashboard in
   the **Workbook** tab, [one tab per chapter](chapters.md), then your material. Each `---` starts a
   new tab. Leave no `<placeholder>` behind.
2. Keep these word for word, because the scripts look for them: the `# Chapter N:` and nine `##`
   headings, the columns and statuses of both kinds of table, "Quest N", "Example openers", "Your
   answer.", "Write here.", "Paste zone: Prompt X output (JSON)", "Paste here.", "Section map
   agreed:" and "Next:".
3. Make the "Done?" column one dropdown with three options: **To do**, **In review**, **Done**.
   Pre-flight starts on Done: it passed before the workbook existed. "Save and publish" has its own
   dropdown with only two: **Not ready**, where it starts, and **Ready**. The Feedback table starts
   empty; its "About" dropdown holds **This article** and **How Claude writes**.
4. Make the times add up to the time box, and the quest timers to the time of their step.
5. **Check that each pass bar can be met**, against the quest's constraint and material. "12 words
   per bullet" and "one bullet is your core line, word for word" clash when that line has 17.
6. Repeat the block of Quest 1 for each key passage they must write. Repeat the block of Prompt A,
   with the next letter, for each number the article needs. A prompt that makes a visual has no
   paste zone.
7. Leave every box and paste zone on its placeholder, or [prefill](chapters.md#prefill) it from
   their own words.
8. Fill the [section map](shape.md#the-section-map), and make each quest serve the job of its
   section.
9. Put this doc's own link in the "Continue from anywhere" line, and the [scoreboard](scoreboard.md)
   under "Numbers counted". No terminal? Leave that line as it is, with no scoreboard.
10. Write the length as `3,000-4,000 words (OK from 1,500)`: great is the range they agreed to, and
    OK is half of its low end. Say once that these, and the From you line, are editorial defaults,
    theirs to change there.

An older workbook keeps its own layout. Do not rebuild it: only
[add what is missing](review.md#upgrade-an-older-workbook).

## Resume

The person moves between Claude chat and Claude Code, and comes back days later. So **everything a
new session needs is in the doc**: the statuses, the Feedback table, the Linking text and the
pictures. Never leave a decision or an open question only in the conversation.

`Use article-blueprint. Continue this workbook: <link>` works in both:

1. Read the whole doc. The "How Claude writes" rows of the Feedback table are your standing rules.
2. Say in one line where things stand: "Chapter 3 of 6 is open."
3. **In Claude Code, is a done step missing from the "Saved" line?** [Sync](save.md) first.
4. A visual waits for a picture [from a repo](visuals.md#a-picture-from-a-repo)? Look there again.
5. Go on with the [next step](next-step.md). Never redo a finished step. A Feedback row with no
   "What Claude did" is yours to finish first. The dashboard and the dropdowns disagree? The
   dropdowns win: fix the dashboard.

## Link it

A link inside the doc is `[text](#<heading id>)`. The ids come from the reply to the write that made
the headings, or from an outline read: so write the headings first, then set the links, and replace
every `#` link of the template, which only stands for its heading.

- **Under each box**: `**Next:**` and the next box of the chapter. The last one gives the words to
  say.
- **In the game plan**: the quests row links to Quest 1, the prompts and data rows to Prompt A.
- **On the dashboard**: one "Do this next" link, to the [next step](next-step.md), after every
  change. An older workbook has it on its status line.

A link to another tab, such as [Draft](draft.md), is a mention of that tab, by the connector's guide
on tabs.

The instructions follow the phase. Change all three at once. The words to say go under the last box,
and from the draft on, in the step's row:

| Phase      | Do this next links to     | The step's row says                                            | Words to say    |
| ---------- | ------------------------- | -------------------------------------------------------------- | --------------- |
| Write      | the first empty box       | Write in the box, then click the Next link under it.           | `Chapter done`  |
| Review     | the first correction left | Read the highlighted correction, pick OK or Not OK, then Next. | `Chapter done`  |
| You talk   | the open chapter          | Answer Claude's questions in the conversation.                 | their answers   |
| Read aloud | the Draft tab             | Read the Draft tab out loud, then tell Claude all you think.   | `Chapter done`  |
| Publish    | the Draft tab             | Publish it, then give Claude its link.                         | the post's link |
| Lessons    | the lessons row           | Answer Claude's three questions.                               | their answers   |

## Write while they write

The person edits the doc while you work, and another session may have changed it since.

- **Read again before each write**, only what changed since your last read, and send the guards the
  connector asks for. A write refused because a block changed: read that block, and their edit wins.
- **Never touch text inside their boxes.** Add around it.
- **A link inside a sentence takes two operations**: replace the words as plain text, then format
  them as a link. A whole new line can carry its link.
- **Group the changes of one step in one call**, so they never see half of it.
- A table cell holds paragraphs and lists only: no heading, so no large text.

## Mark a step done

1. Check its "Done when" yourself: read the box, the zone or the commit. If it is not met, say what
   is left and leave the row as it is.
2. Set that row's dropdown. Pick the option by its **name**, read from the doc: the order of the
   options differs between workbooks. If the write is refused because the doc changed, read the row
   again: their edit wins.
3. Update the "Do this next" link, and the [scoreboard](scoreboard.md), each time a step changes, In
   review included. The chapter has nothing left? [Close it](chapters.md#open-and-close).
4. **"Save and publish" has no Done.** It goes to Ready
   [when the script says so](review.md#ready-to-publish), or they decide to publish anyway, and that
   is not finished yet. When the post is live, start its "Done when" cell with `Live: <link>`: from
   then on it counts as a done step.
5. [Sync](save.md) the articles repo. In chat, leave the "Saved" line as it is.
6. End on the [next step](next-step.md).
