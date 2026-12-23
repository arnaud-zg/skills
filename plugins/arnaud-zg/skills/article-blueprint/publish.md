# Create the draft on the platform

**The last chapter is one copy and one paste, made by the person.** `draft created` ends it: 100%.

1. **You**: set "Create the draft" to Ready, and generate the Draft tab with no highlight. Check
   that it holds **only the article**: no bar, no menu, no helper link, so that Cmd+A then Cmd+C
   takes it all. [Sync](save.md).
2. **You**: build no copy page and no extra artifact. Write in the chapter what the paste leaves out
   on their platform, and nothing else.
3. **They**: copy the whole tab, paste it in a new post, check the list and
   [the post's URL](#the-posts-url), and write `draft created`.
4. **You**: close the chapter, in one call. It also sets the step to Done:

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/chapter.mjs <article folder> --reads <path> --doc <link> --created
   ```

   Check that `at` says 100%. Then update the scoreboard, sync, and say that all is done.

**What a paste leaves out**:

- The title and the subtitle have their own fields.
- Pictures can fail one by one: give their number, from the next step, to count them.
- A pull quote is set in the platform's editor.
- Substack has no tables: such a table goes in as a picture.

## The post's URL

**Check it before they publish: it can't change safely once the email goes out**, because the old
link may end on a 404. A platform can build it from the title and cut it: Substack does, and shows
it in the post's settings. A good one is short, holds the main keywords and reads as the title:

- Cut: `skip-smartly-catch-early-rethinking`
- Better: `skip-smartly-catch-early-rethinking-your-feedback-loop`

## After the draft

**The public link can come later, and blocks nothing.** When they give it, start the step's "Done
when" cell with `Live: <link>`, then ask for the [lessons](SKILL.md#6-lessons).

An older workbook calls the step "Save and publish". Its dropdown has no Done? Leave it on Ready,
and start its "Done when" cell with `Draft created: <date>`.
