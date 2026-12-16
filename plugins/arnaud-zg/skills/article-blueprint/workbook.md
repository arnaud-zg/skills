# The workbook

**Every new workbook is one Claude Doc built from [template.md](template.md), and from nothing
else.** Same format each time: the person jumps from link to link without thinking, and the scripts
can read it.

## Build it

1. Copy the template into a new Claude Doc in the same order, with their words from the interview.
   Leave no `<placeholder>` behind, and keep every instruction as short as it is.
2. Keep these word for word, because `scripts/workbook.mjs` looks for them: the seven `##` headings,
   the five columns, "Quest N", "Example openers", "Your answer.", "Write here.", "Paste zone:
   Prompt X output (JSON)", "Paste here." and "Next:".
3. Make the "Done?" column one dropdown with three options: **To do**, **In review**, **Done**.
   Pre-flight starts on Done: it passed before the workbook existed.
4. Make the times add up to the time box.
5. Repeat the block of Quest 1 for each key passage they must write. Repeat the block of Prompt A,
   with the next letter, for each number the article needs. A prompt that makes a visual has no
   paste zone.
6. Leave every box and paste zone on its placeholder. Never fill one for them.

An older workbook keeps its own layout. Do not rebuild it; read it as it is.

## Link it

A link inside the doc is `[text](#<heading id>)`. The ids come from the reply to the write that made
the headings, or from an outline read: so write the headings first, then set the links, and replace
every `#` link of the template, which only stands for its heading.

- **Under each box**: `**Next:**` and the next quest, by its number and title. The last quest links
  to Example openers, and Example openers gives the words to say for the exam.
- **In the game plan**: the quests row links to Quest 1, the prompts and data rows to Prompt A.
- **On the status line**: `**Next:**` and a link to the first thing not done. That is the first
  empty box during the quests, and the first redo during the review.

## Mark a step done

1. Check its "Done when" yourself: read the box, the zone or the commit. If it is not met, say what
   is left and leave the row as it is.
2. Set that row's dropdown. Pick the option by its **name**, read from the doc: the order of the
   options differs between workbooks. If the write is refused because the doc changed, read the row
   again: their edit wins.
3. Update the status line: the count, the minutes left and the Next link.
4. Say the next action, one only: what you do now, or what the person does, with its link.
