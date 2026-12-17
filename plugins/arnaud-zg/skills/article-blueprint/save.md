# Sync to the articles repo

**The doc is where they write; the repo keeps its versions.** Sync each time a step changes to Done,
when they say `Sync my article`, and on resuming in Claude Code if a done step is not saved.

## With a terminal

1. Compare the workbook's "Saved in the articles repo" line with the step statuses, and say which
   steps are not saved yet.
2. Pick the folder by the repo's rules, or `articles/<yyyy-mm>-<slug>/` when it has none. Work on
   the article's branch; on the default branch, make one first.
3. Export each tab as markdown with the Claude Docs connector: the **Workbook** tab, **every
   chapter** tab, **📦 Material for Claude**, and the **Draft** tab when there is one. Never retype
   or decode the result yourself.
4. Give the script the place where the result landed: the file the host saved it to, or else the
   folder of this session's transcripts (in Claude Code, `~/.claude/projects/<project>/`).

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/snapshot.mjs <export> <article folder> --doc <link>
   ```

   It joins them in order into `workbook.md`, without the
   [navigation bars](chapters.md#the-navigation-bar). The tabs landed in several files? Give the
   first, then each other one with `--with <export>`. It also writes `data/prompt-<letter>.json` for
   each filled paste zone. Run it again with `--as article` for the Draft tab: it writes
   `article.md`. Each one skips the other tab's exports. Without an article folder it saves nothing,
   and only lists the boxes and zones to fill and the next step.

   Save the workbook first, then the Draft. Both end on the article's level and the
   [next step](next-step.md). Then [update the scoreboard](scoreboard.md#fill-it-in). The codes of
   their OKs stay on each passage whose text is the same.

   **A change made by `fix.mjs`, `approve.mjs` or `chapter.mjs` needs no export**: the saved files
   already have it. Once the doc took the batch, go to step 7.

5. On exit 1 a paste zone is not valid JSON and nothing was saved: name the zone, and ask for the
   output again. On exit 2 an export is missing: export the tab it names, then run again.
6. Put the pictures in `assets/`, those made in chat too, and point each image of `article.md` to
   its file there. A main picture marked `To sign`?
   [Add its watermark](visuals.md#the-main-pictures-watermark) first, then replace it in the doc.
   Lessons answered in chat? Add them to `LESSONS.md`.
7. Run the repo's checks, then commit those files only and push **by the repo's own rules**: its
   sync command if it has one, or else the article's branch. **Never push to the default branch,
   never force-push, never merge.** No remote, or the push fails? Say so, and keep the commit.
8. **Only after the push**, update the line in the doc: "steps 1 to 4, on 2030-01-15". Nothing
   pushed? Say "committed, not pushed" there. The copy in the repo shows the line of the sync
   before: that is expected.

## Without a terminal

**A step set to Done in chat is not synced: leave the "Saved" line, the scoreboard and its date as
they are**, so that the next Claude Code session sees what is missing. Offer the export of the
workbook, and of the Draft when there is one, and say: "In Claude Code, say `Sync my article` with
this doc's link."

Save each answer of the lessons as a row of the Feedback table, so that the next sync can add it to
`LESSONS.md`.
