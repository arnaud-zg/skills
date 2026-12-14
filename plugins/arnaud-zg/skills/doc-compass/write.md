# Write a page people read

**Readers scan first and read second, so the page's shape carries half its message.** Most readers
of developer docs search for one fact, scan for it and leave (why: R-01, R-02). Write every page so
a scanning reader finds their answer, and a careful reader still gets the whole argument.

## Lead with the value, then climb

A README, a docs home and an Explanation open with what the reader gets, in everyday words, then go
deeper sentence by sentence, never labelling a level: by [explain-climb](../explain-climb/SKILL.md)
if installed (why: R-06). Without it: the value first, then what it does and the idea behind it,
then the trade-off, each step true on its own.

A README's lead has a fixed shape. A repository's root README gets two lines in its centred block:
the promise in bold, in the reader's words, then one plain line of proof (what it works with, what
it needs none of). A package README gets one bold sentence under its header: the promise, a colon,
the proof. For example:

```markdown
<div align="center">
  <b>Find migrations that break on real data when your tests run, not in production.</b>
  <br/>
  Every migration runs with rows in place: Drizzle, Prisma or plain SQL, on SQLite or Postgres, no Docker.
</div>

**Find migrations that break on real data when your tests run, not in production: every migration
runs with data in place.**
```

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
- **Cut what does not serve the reader's task**: history, asides, decoration (why: R-03, R-04).

## Give the page a voice and a rhythm

Docs read as a colleague explaining, not as a form filled in.

- **Vary the length.** A short sentence lands a point. A longer one carries the reasoning that leads
  to it, with its "because" and its "unless". Paragraphs of one to four sentences, not all the same.
- **Speak to the reader**: "you", the active voice, the present tense.
- **Show before telling.** Open a reference entry or a how-to with its example, then explain it:
  developers copy the example first (why: R-01, R-05).

## Read it as the reader

Before you finish, scan the page for ten seconds: titles, bold lines, the first words of each
paragraph, the code. If that alone does not tell what the page gives and where, the shape is not
done. Then read the level 1 line to someone outside the project: if they cannot say back what it is
for, rewrite it. Read the rest aloud: a sentence you stumble on is one the reader skips.
