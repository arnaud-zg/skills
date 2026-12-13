# Evidence

**Every rule and guard here was paid for** in the docs of real projects, kept by people and agents
who meant to keep them true.

## E-01 · The index that forgot its pages

A project's docs home was a well-built Diataxis index. Over a few months, 39 of its 66 pages stopped
being reachable from it, including one the agent instructions called a core reference. Nobody
removed them: new pages were simply never added. Counted by `check-docs.mjs docs --json`.

## E-02 · The anchor that moved

A how-to page's table of contents linked a heading that had since been renamed. The project had a
pointer check, but it covered skill folders only, and the docs were not one. The link sat broken
until a reader clicked it.

## E-03 · Callouts piled on top

Pages opened with "Updated in v3.1" callouts while the project moved through four later versions.
The body under each callout stayed as it was, so a reader had to work out which of the two was true.
Corrections written inline, "it said X until then", did the same inside sentences.

## E-04 · One page, three readers

Feature pages each held a states table, the design reasoning and a screenshot workflow. They were
filed under Explanation, though most of each page was reference. A reader looking up a state read
past the reasoning; a reader asking why read past the table.

## E-05 · The page too cited to delete

A spec page was replaced by a newer one, but code comments in dozens of files cited the old path.
Rewriting every comment risked breaking more than it fixed. The project kept a one-page gravestone
at the old path saying where the content went, and every citation kept resolving.

## E-06 · Generated docs that land with their source

Database diagrams were generated from the schema, and a commit hook ran the generator's `:check`
whenever the schema or the diagrams changed. A schema change and its diagrams always landed
together. Hand-written pages next to them, with no such check, drifted.

## E-07 · The lint that never ran

A project defined `lint:md` and configured it carefully, with a reason written next to every ignored
path. It was in no commit hook, no CI job and no verify script, so it had never failed.

## E-08 · One count, three values

The same count of citations was given as three different numbers on three pages, each written from
memory at a different time. None named the command that printed it.

## E-09 · The index that broke the house style

A project's agent instructions banned one punctuation mark everywhere, docs included. Its own docs
index used it 30 times, counted by `check-docs.mjs docs --ban`. A rule nobody checks holds only
where someone remembers it.

## E-10 · Decisions linked both ways

A decision record's status said it superseded parts of an earlier one, and the earlier record
pointed forward to it. A reader landing on either found the other. Records elsewhere that said
"superseded" one way only left the older one looking current.

## E-11 · One skill list, four copies

A repository listed its skills in four places: the root README, the docs index, a plugin README and
`llms.txt`. Three skills were added to two of them; the root README and the docs index missed them
until a reader noticed. Keeping one list, in the plugin README, and linking it from the other three
cut 177 lines and left one table to edit per new skill.

## E-12 · The docs that drifted from the code

A monorepo's packages each shipped a reference page with pasted snippets. Rewriting them as example
files run by the tests came with four bug fixes in the same changes, among them a zero limit and a
failing drain nobody had reported. A snippet rots quietly; an example file a test runs breaks the
build.

## E-13 · The guides behind a folder listing

Four package READMEs ended with "Full guides" linking the docs folder on GitHub. Every reader landed
on a file listing and had to pick a page. The check passed, since a folder exists. The same sweep
found eleven more links to folders, in the root README, the docs and three examples.

## E-14 · Titles longer than their links

Two packages' docs, imported into one site, titled their tutorials "🚀 expo-native-guard: Stop a
native-only import from crashing Expo Go" and "🚀 Tutorial: prove a row survives your migrations".
The overview linked both as "🚀 Tutorial"; the sidebar showed the long titles, cut off, and
differently built. A reader could not tell the same page apart in two places.

## E-15 · One block, two shapes, one wrong address

The same two packages ended their READMEs with a docs block: "📚 Docs" with bold bullets in one, "📚
Documentation" with inline links in the other. The first linked its pages at the repository's old
name, so the docs importer did not recognise them as its own pages, and every link on the imported
site went to GitHub instead of the page beside it. No check read the README.

## E-16 · A task list on some how-to pages only

A how-to page listing its twelve tasks at the top was the easiest to use, but the other packages'
how-to pages had no list, or one out of the order of the sections. The reader could not rely on the
layout from one package to the next.
