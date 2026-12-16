# Save to the repo

**The doc is where they write; the repo keeps its versions.** Save the workbook before any writing
starts, and the article once they agree with every line.

## With a terminal

1. Pick the folder by the repo's rules, or `articles/<yyyy-mm>-<slug>/` when it has none. If the
   rules or a hook protect the current branch, make a new one first.
2. Export the tab as markdown with the Claude Docs connector. Never retype or decode the result
   yourself.
3. Give the script the place where the result landed: the file the host saved it to, or else the
   folder of this session's transcripts (in Claude Code, `~/.claude/projects/<project>/`).

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/snapshot.mjs <export> <article folder> --doc <link>
   ```

   It writes `workbook.md`, and `data/prompt-<letter>.json` for each filled paste zone. For the
   final version, add `--as article`: it writes `article.md`. Without an article folder it saves
   nothing, and only lists the next step and the boxes and zones to fill.

4. On exit 1 a paste zone is not valid JSON and nothing was saved: name the zone, and ask for the
   output again. On exit 2 there was no export to read.
5. Put the visuals in `assets/`. Run the repo's checks, show the diff, then commit those files only.
   Never push unless asked.

## Without a terminal

Export the doc as markdown, hand it over, and say: "In Claude Code, give article-blueprint this
doc's link, and it saves the workbook."
