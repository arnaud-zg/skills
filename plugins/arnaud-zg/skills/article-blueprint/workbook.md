# The workbook

**Every new workbook is one Claude Doc built from the template, and from nothing else.** Three pages
hold it, copied in this order: [template.md](template.md) (dashboard and chapters),
[template-plan.md](template-plan.md) and [template-notes.md](template-notes.md) (your material).
Same format each time: the person jumps from link to link without thinking, and the scripts can read
it.

## Build it

1. Copy the template into a new Claude Doc, with their words from the interview: the dashboard in
   the **Workbook** tab, [one tab per chapter](chapters.md), then your material. Each `---` starts a
   new tab. Leave no `<placeholder>` behind.
2. Keep these word for word, because the scripts look for them: the `# Chapter N:` and nine `##`
   headings, the columns and statuses of both kinds of table, "Quest N", "Example openers", "Your
   answer.", "Write here.", "Paste zone: Prompt X output (JSON)", "Paste here.", "Section map
   agreed:" and "Next:".
3. Make the "Done?" column one dropdown with three options: **To do**, **In review**, **Done**.
   Pre-flight starts on Done: it passed before the workbook existed. "Create the draft" has its own
   dropdown: **Not ready**, where it starts, **Ready**, and **Done**. The Feedback table starts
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

1. **In Claude Code**: [sync](save.md) first, then take `at` and `next` from the script. **In
   chat**: read the doc, then find the step in [the order](order.md).
2. Say it in the first reply, with nothing before it: "Chapter 3 of 6, 45% done", then the next
   step. **Interview still open?** Recap in 3 lines at most before the question: the title, the main
   idea and the examples.
3. The "How Claude writes" rows of the Feedback table are your standing rules.
4. A visual waits for a picture [from a repo](visuals.md#a-picture-from-a-repo)? Look there again.
5. Go on with the [next step](next-step.md). Never redo a finished step. A Feedback row with no
   "What Claude did" is yours to finish first. The dashboard and the dropdowns disagree? The
   dropdowns win: fix the dashboard.

## Link it

A link inside the doc is `[text](#<heading id>)`. The ids come from the reply to the write that made
the headings, or from an outline read: so write the headings first, then set the links, and replace
every link of the template with a `#`, which only stands for its heading.

- **Under each box**: `**Next:**` and the next box of the chapter. The last one gives the words to
  say.
- **In the game plan**: the quests row links to Quest 1, the prompts and data rows to Prompt A.
- **On the dashboard**: one "Do this next" link, to the [next step](next-step.md), after every
  change. An older workbook has it on its status line.

A link to another tab, such as [Draft](draft.md), is a mention of that tab, by the connector's guide
on tabs.

The words to say under the last box of a chapter are always `Chapter done`, and `draft created` in
the last one.

## Write while they write

The person edits the doc while you work, and another session may have changed it since.

- **Read again before each write**, only what changed since your last read. Their edit wins.
- **Never touch text inside their boxes.** Add around it.
- **Group the changes of one step in one call**, so they never see half of it.
- A table cell holds paragraphs and lists only: no heading, so no large text.

## Mark a step done

1. Check its "Done when" yourself: read the box, the zone or the commit. If it is not met, say what
   is left and leave the row as it is.
2. The chapter has nothing left? [Close it](chapters.md#open-and-close): the script sets its steps.
   One step only? Set that row's dropdown, by the option's **name**: the order differs between
   workbooks. Then update the "Do this next" link and the [scoreboard](scoreboard.md).
3. "Create the draft" goes to Ready [when the script says so](review.md#ready-to-publish), and to
   Done [once they wrote `draft created`](publish.md).
4. [Sync](save.md), then end on the [next step](next-step.md). In chat, leave the "Saved" line as it
   is.
