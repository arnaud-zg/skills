# The convention

**A caller's own format, held on top of [the brief](brief.md).**

When a caller's format applies (a pull request template, a house style), it is written into the
brief, so the check sees every word that will be drawn. Every field is optional.

| Field      | Holds                                                           | The check refuses                                         |
| ---------- | --------------------------------------------------------------- | --------------------------------------------------------- |
| `lead`     | the name of the opening slot, such as "Why it matters"          | nothing: the TLDR is drawn in it, so it needs no block    |
| `headings` | a list of every section the convention requires, lead included  | a required heading no block carries, or one in the fold   |
| `picture`  | `"image"` when the convention requires a screenshot, or `"any"` | `"image"` with no block carrying an image picture         |
| `banned`   | a list of characters the convention forbids                     | any text a reader sees holding one (below)                |
| `footer`   | a line or a list of lines the convention requires word for word | nothing to reword: a hit in it is reported for the caller |

A required section is never folded and never dropped. Headings match whatever their case and
spacing, and a block heading that is a required one is exempt from the 6-word cap: it is the
caller's wording. When the convention requires more sections than the block limit, the check says so
and the caller decides: trim the convention, or split the work.

The footer is drawn after the sources line, outside the word budget. An em dash or a banned
character in it is still reported, with the fix "the caller's own text: ask the caller".

The banned scan reads only what a reader sees: the title, the TLDR, headings, lines, table cells,
every line of a chart, alt text, copy snippets, the fold, the sources and the footer. Never the
target, or a picture's kind or file. Of a chart it skips only styling lines (`classDef`, `class`,
`style`, `linkStyle`, `%%` comments) and the diagram type, and takes out only syntax: arrows and
links, a node id with its shape brackets, quotes, and a line's leading keyword (`participant`, `as`,
`loop`, `subgraph`, `section`, `title`, `x-axis`, `quadrant-1` and the like).
