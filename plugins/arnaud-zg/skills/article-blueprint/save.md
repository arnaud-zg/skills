# Save to the repo

**The doc is where they write; the repo keeps its versions.** Save the workbook before any writing
starts, and the article once "Save and publish" is Ready. Save the workbook again with the article:
it now holds their feedback.

## With a terminal

1. Pick the folder by the repo's rules, or `articles/<yyyy-mm>-<slug>/` when it has none. If the
   rules or a hook protect the current branch, make a new one first.
2. Export one tab as markdown with the Claude Docs connector: the **workbook** tab for the workbook,
   the **Draft** tab for the article. Never retype or decode the result yourself.
3. Give the script the place where the result landed: the file the host saved it to, or else the
   folder of this session's transcripts (in Claude Code, `~/.claude/projects/<project>/`).

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/snapshot.mjs <export> <article folder> --doc <link>
   ```

   It writes `workbook.md`, and `data/prompt-<letter>.json` for each filled paste zone. For the
   final version, add `--as article`: it writes `article.md` from the Draft tab. Each one skips the
   other tab's exports. Without an article folder it saves nothing, and only lists the next step and
   the boxes and zones to fill.

4. On exit 1 a paste zone is not valid JSON and nothing was saved: name the zone, and ask for the
   output again. On exit 2 there was no export of that tab to read: export it, then run again.
5. Put the visuals in `assets/`, and point each image of `article.md` to its file there. Run the
   repo's checks, show the diff, then commit those files only. Never push unless asked.

## Without a terminal

Export the tab as markdown, the workbook's or the Draft's, hand it over, and say: "In Claude Code,
give article-blueprint this doc's link, and it saves the workbook and the article."
