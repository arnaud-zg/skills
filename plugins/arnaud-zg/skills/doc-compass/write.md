# Write a page people read

**Readers scan first and read second, so the page's shape carries half its message.** Most readers
of developer docs search for one fact, scan for it and leave (why: R-01, R-02). Write every page so
a scanning reader finds their answer, and a careful reader still gets the whole argument.

## Pick the form by what the information is

The form follows the content, never the habit. A page built from one form only, all paragraphs or
all bullets, is the first sign it was not.

| The information is…                   | Show it as                                 | Not as                      |
| ------------------------------------- | ------------------------------------------ | --------------------------- |
| steps done in order                   | a numbered list, one action per step       | a paragraph of "then"s      |
| something to type                     | a code block, complete and runnable        | inline prose, a placeholder |
| what the reader should see            | an output block copied from a real run     | a description of the output |
| facts to compare, or look up by a key | a table                                    | a list of "X is…" sentences |
| a flow, a structure, a dependency     | a diagram (Mermaid), then one line on it   | three paragraphs of arrows  |
| parallel items with no order          | a bullet list, each one line               | a comma-joined sentence     |
| a choice that depends on a condition  | a table: "if…", "do…"                      | nested bullets              |
| a reason, a trade-off, a story        | prose, short paragraphs                    | bullets cut from a sentence |
| one thing the reader must not miss    | one bold sentence, or one callout per page | a page of callouts          |

Text and a picture together teach better than text alone, when the picture carries the content and
not decoration (why: R-04).

## Make the shape easy to scan

- **Front-load.** Every heading, paragraph, list item and table cell opens with the word that
  carries it. A scanning reader reads the first words of each line and little else (why: R-02).
- **Signal what matters.** The answer line in bold under the title, one bold phrase where a section
  turns, informative headings. Bold everything and nothing stands out (why: R-04).
- **Segment.** One idea per paragraph, one task per section. A section longer than a screen is two
  sections (why: R-04).
- **Cut what does not serve the reader's task**: history, asides, decoration. Every sentence earns
  its place by what the reader does with it (why: R-03, R-04).

## Give the page a voice and a rhythm

Docs read as a colleague explaining, not as a form filled in.

- **Vary the length.** A short sentence lands a point. A longer one carries the reasoning that leads
  to it, with its "because" and its "unless". Paragraphs of one to four sentences, not all the same.
- **Speak to the reader**: "you", the active voice, the present tense. "Run the check", not "the
  check should be run".
- **Show before telling.** Open a reference entry or a how-to with its example, then explain it:
  developers copy the example first (why: R-01, R-05).
- **Name things the same way everywhere.** A page's title is the name every link gives it:
  `🚀 Tutorial`, not `🚀 Tutorial: build a kit`. What the page covers goes in the bold line under
  the title. The check holds it (`titled`).

## Keep every set alike

A reader who learned one package's docs knows them all. Same four titles, same breadcrumb, same "📚
Documentation" block in every README ([blocks/readme-docs.md](blocks/readme-docs.md)), same task
list at the top of every how-to with two tasks or more. The check holds all three (`titled`,
`entry`, `listed`). Whatever varies is the content, never the frame.

## Read it as the reader

Before you finish, scan the page for ten seconds: titles, bold lines, the first words of each
paragraph, the code. If that alone does not tell what the page gives and where, the shape is not
done. Then read it aloud: a sentence you stumble on is one the reader skips.
