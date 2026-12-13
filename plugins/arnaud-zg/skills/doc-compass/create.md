# Create a docs set

1. **Ask who reads the docs and what they come to do.** Users of a library, operators of a service,
   contributors to a repo: each audience gets its own set. Write the answer as the index's pitch
   line: what the docs give that reader, in everyday words, by
   [explain-climb](../explain-climb/SKILL.md) if installed.
2. **Size to the need.** A tool under a few hundred lines needs a README with the four headings, not
   four pages. Split into pages when a section outgrows a screen (why: E-04).
3. **Copy the templates as they are.** `templates/` is a whole `docs/` folder: index, the four
   quadrants, `adr/` with its first record, and a gravestone to keep for later. Copy it, then delete
   what the project does not need yet, and the row that links it. When `docs/` already exists, copy
   page by page instead, so nothing is overwritten.

   ```sh
   cp -R ${CLAUDE_SKILL_DIR}/templates docs && rm -f docs/gravestone.md
   ```

4. **Show real examples.** Each reference and how-to links an example file the project's own tests
   run, never a pasted snippet. How those tests are written is the project's choice (why: E-12).
5. **Fill from the code, not from memory.** Every command, flag, field and default in the Reference
   is read from its source, and the table names that source. Every "You should see" in the Tutorial
   is copied from a real run (why: E-08).
6. **Write the Tutorial first, with one path.** It is the page that proves the product works, and
   writing it finds what the other pages must cover. Write the Tutorial and the how-to steps at
   strict level, the Reference and the Explanation at standard, by
   [plain-language](../plain-language/SKILL.md) if installed. Without it: one action per step, a
   verb first, 20 words at most.
7. **Title each quadrant page by its name**, `# 🚀 Tutorial`, and put what it covers in the bold
   line under it. **Title every how-to task as a task** ("Rotate the API key"); with two tasks or
   more, list them all at the top, in the order of the sections, on every how-to page.
8. **Every "why" goes in the Explanation**, each heading a principle stated as a sentence. A real
   design choice also gets a record in `adr/`, linked from there; an architecture choice (which
   port, which adapter) is one, see hexagonal-architecture's
   [design](../hexagonal-architecture/verbs/design.md) if installed.
9. **Replace every `{placeholder}`.** A page still holding one is not done. Find them with
   `grep -rn '{[A-Za-z]' docs`.
10. **Write it to be read, not filled in**: the form each piece of content needs, a rhythm, a voice,
    by [write.md](write.md). **Open every page glance-first.** Under the title, one line that
    answers the reader's question, then the page's key numbers (steps, minutes, limits, defaults)
    when it has any, then a diagram or table before the prose it proves. A reader should know what
    the page gives them in under one minute. When the `glance-first` skill is installed, write that
    opening with it.
11. **Link the set from the project's README** with the block below, the same in every package, at
    the repository's current address: full addresses, since npm and docs importers read the README
    too. Keep the rows of pages that exist. Name that README as the set's `"readme"` in
    `doc-compass.json`, so the check holds it (why: E-15).

    ```markdown
    ## 📚 Documentation

    | If you want to…                  | Read                                                                                  |
    | -------------------------------- | ------------------------------------------------------------------------------------- |
    | learn by doing, from scratch     | 🚀 [Tutorial](https://github.com/{owner}/{repo}/blob/main/{folder}/tutorial.md)       |
    | get a specific task done         | 🛠️ [How-to guides](https://github.com/{owner}/{repo}/blob/main/{folder}/how-to.md)    |
    | look up a command, field or rule | 📖 [Reference](https://github.com/{owner}/{repo}/blob/main/{folder}/reference.md)     |
    | understand why it works this way | 💡 [Explanation](https://github.com/{owner}/{repo}/blob/main/{folder}/explanation.md) |
    | see what changed in each release | 📜 [Changelog](https://github.com/{owner}/{repo}/blob/main/{package}/CHANGELOG.md)    |
    ```

    The last row is there when a `CHANGELOG.md` sits beside the README, as Changesets writes it.

12. **Wire the check where it runs.** List the docs folders and banned strings in
    `doc-compass.json`, with `"examples": "<folder>"` when examples do not live in `examples/`, then
    call the check with no arguments from a commit hook or the project's verify script, not only
    from CI nobody triggers (why: E-07). Run it, and stop at exit 0. Add `"plain": true` to also
    print [plain-language](../plain-language/SKILL.md) notes, if installed. A note never fails it.

## Rebuild a messy set

Do not rewrite in place. Sort first, then move:

1. List every page with its quadrant, using [place.md](place.md). A page with two quadrants is
   split, and each half goes to its own page.
2. Move content into the new pages. A page cited from code or other repos leaves a gravestone at its
   old path (why: E-05); any other page is deleted.
3. Rebuild the index last, from what exists, then run the check.
