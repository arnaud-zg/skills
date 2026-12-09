---
fulfils: target
target: artifact
---

# target · artifact

**An HTML page, published with the host's artifact tool.** Mermaid renders natively there, so a
chart goes in as its source, not as an image. Start from
[report-template.html](./report-template.html): a working page with the regions below and the styles
a report needs. Replace its content, keep its structure.

## The page

| Region   | Brief       | On the page                                                             |
| -------- | ----------- | ----------------------------------------------------------------------- |
| masthead | `title`     | the page title, then the TLDR as a lead paragraph, then a meta line     |
| people   | `people`    | one row of names with an avatar or initials, and an empty dashed avatar |
| figures  | `numbers`   | one ruled strip: the value large, the label small. Never a card each    |
| callout  | first block | optional: the one problem, in a tagged strip above the contents         |
| contents | `blocks`    | a sticky bar linking each block by its heading. No numbers by default   |
| sections | `blocks`    | one section each: the heading, the picture, then the line               |
| fold     | `fold`      | a closed `<details>` per entry, after the last block                    |
| sources  | `sources`   | a three-column foot: read, not read, not tested                         |

- The TLDR is the lead, not a summary above it. No eyebrow or kicker above the title: the title
  carries its own weight.
- The figures are one strip with hairlines, not a row of stat cards. A value keeps its unit and uses
  tabular numerals.
- The people row is optional. A person is `{name, role, avatar}`: show the avatar when given, its
  initials otherwise, and one dashed empty circle for work nobody owns.
- Follow the host's own page rules (title, theme tokens, light and dark, allowed script sources).
  The host's rules decide the form; the brief decides what is said.
- The page reads in light and dark, and nothing scrolls sideways on a phone except a wide table or
  chart inside its own frame.

## Easy to review

A reader reviews in order: understand, check, act. Make that order visible.

- With three blocks or more, a sticky bar under the top links to each block by its heading. The
  heading is the label: no section numbers unless the sequence itself carries information.
- The first block is the one picture that shows the answer. A block that proves a claim shows its
  evidence beside the claim, and a table's cells name where each piece came from.

## Pick the picture

The picture is chosen by the problem, as [domain/pictures.md](../domain/pictures.md) says. Three
shapes carry most reports, and the template holds one of each:

| The block says                    | Shape       | Drawn as                                                              |
| --------------------------------- | ----------- | --------------------------------------------------------------------- |
| how goals narrow into sub-goals   | goal ladder | stacked rungs, narrowing, the current goal tinted, then two sub-goals |
| what each step hands to the next  | dataflow    | two tracks: data chips in, a card per step with its owner, a chip out |
| which artifact crosses a boundary | ports table | `From → To`, `Shared`, `Shape`, three columns                         |

- **Goal ladder.** Use it when the work sits under a program, a quarter goal or a sprint goal. Three
  rungs, each narrower than the one above, the current goal tinted and tagged. Two sub-goals below,
  each with its tickets. A footer names what comes after.
- **Dataflow.** Use it when the work is a pipeline. Three Mermaid panels: one per track, one for the
  merge. Chips are data, cards are steps, and each step names its owner on a second line. A
  connector carries its port label as an edge label (`the run`, `count point`, `2 series`). Draw
  after `document.fonts.ready`, or Mermaid measures labels in the fallback font and clips them.
- **Ports table.** Use it when the reader must know the interface, not the flow. One row per
  handoff: where it goes, what crosses, and its shape. Name tags, timestamps and flags in the shape.
- On a phone the dataflow becomes the same two tracks stacked, one after the other. Never scale a
  wide chart down to fit: it becomes unreadable.

## Comment sheets

A copy snippet is a sheet, so the reader can read it before posting it.

| Part   | From the snippet                                                          |
| ------ | ------------------------------------------------------------------------- |
| head   | `label`, as the sheet's heading                                           |
| body   | `text`, drawn as prose: a heading per section, bullets and numbered lists |
| raw    | the exact `text` in a hidden `<textarea>`, so Copy keeps every character  |
| button | Copy: `navigator.clipboard.writeText` in the click, a select fallback     |
| tick   | a "Posted" checkbox: the sheet dims, the contents bar counts the posted   |
| meter  | `score` as a bar and a number, green from 8, amber below; none without it |

- A long comment is read, not decoded: never draw it in monospace. Draw its sections as headings,
  its `-` lines as a list, its `1.` lines as an ordered list, the rest as paragraphs.
- The raw text stays exact. Never reword, reorder or re-punctuate what the reader will paste.
- The tick state goes in `localStorage` inside `try/catch`, and the page works without it.
- A text line that starts with `Problem:`, `Proposal:` or `Example:` has that word drawn as a bold
  label, `Problem:` in the warning colour, so the reader finds the problem first.

## Style

The template carries these rules; keep them when you replace its content.

- Two faces at most: a display serif for the title and the section headings, a text sans for the
  rest. A monospace face is for identifiers, paths and tags, never for prose.
- Colour means status, not decoration. Green: exists today. Amber: new or under review. Dashed
  outline: later or unowned. Never colour alone: every state also carries a word.
- Depth is a hairline border and one soft, offset shadow. No zero-offset halo, no coloured side
  border above 1px.
- One authored motion, on the dataflow only: its connectors draw once on load. Everything else is
  still, and `prefers-reduced-motion` turns it off.
- Every control has hover, focus-visible and active states, and the focus ring uses the accent.

## Publish

Publish with the host's artifact tool, and republish to the same address when revising, never a new
one. Hand over the link. The page is private until the person shares it.
