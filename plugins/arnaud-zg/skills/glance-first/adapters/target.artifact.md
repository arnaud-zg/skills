---
fulfils: target
target: artifact
---

# target · artifact

**An HTML page, published with the host's artifact tool.** Mermaid renders natively there, so a
chart goes in as its source, not as an image. Start from
[report-template.html](./report-template.html): a skeleton with one slot per region below and the
script that runs Mermaid and the Copy button. Replace its content, keep its structure. The rules the
page follows are in [domain/design.md](../domain/design.md); this page holds only the mapping from
the brief.

## The page

| Region   | Brief       | On the page                                                             |
| -------- | ----------- | ----------------------------------------------------------------------- |
| masthead | `title`     | the page title, then the TLDR as a lead paragraph, then a meta line     |
| people   | `people`    | one row of names with an avatar or initials, and an empty dashed avatar |
| figures  | `numbers`   | one ruled strip: the value large, the label small. Never a card each    |
| callout  | first block | optional: the one problem, in a tagged strip above the contents         |
| contents | `blocks`    | a sticky bar linking each block by its heading. No numbers by default   |
| sections | `blocks`    | one section each: the heading, the picture, then the line               |
| comments | `copy`      | one sheet per snippet, inside the block that carries it                 |
| fold     | `fold`      | a closed `<details>` per entry, after the last block                    |
| sources  | `sources`   | a three-column foot: read, not read, not tested                         |

- The people row is optional. A person is `{name, role, avatar}`: show the avatar when given, its
  initials otherwise, and one dashed empty circle for work nobody owns.
- With three blocks or more, the contents bar links each block by its heading. The first block is
  the one picture that shows the answer.
- Follow the host's own page rules (title, theme tokens, light and dark, allowed script sources).
  The host's rules decide the form; the brief decides what is said.

## Pick the picture

The picture is chosen by the problem, as [domain/pictures.md](../domain/pictures.md) says. Three
shapes carry most reports. Each is a `mermaid` or `table` picture, so the brief check holds it.

| The block says                    | Picture                                                                |
| --------------------------------- | ---------------------------------------------------------------------- |
| how goals narrow into sub-goals   | `flowchart TB`: program, goal, sprint, then two sub-goals with tickets |
| what each step hands to the next  | `flowchart TB` per track: input, step with its owner, output           |
| which artifact crosses a boundary | table: `From → To`, `Shared`, `Shape`                                  |

- **Goal ladder.** Use it when the work sits under a program or a sprint goal. Tint the current goal
  `NEW:`, and give each sub-goal its tickets in the label.
- **Dataflow.** Use it when the work is a pipeline. One chart per track, one for the merge. Name the
  owner on a second line of the step (`A. Rivera`, or `unassigned`), and put the port label on the
  edge (`the run`, `count point`).
- **Ports table.** Use it when the reader must know the interface, not the flow. One row per
  handoff. Name tags, timestamps and flags in the shape.

## Comment sheets

A copy snippet is a sheet, so the reader can read it, decide per snippet, and keep track.

| Part   | From the snippet                                                               |
| ------ | ------------------------------------------------------------------------------ |
| head   | `label`, as the sheet's heading                                                |
| meter  | `score` as a bar and a number, green from 8, amber below; none without a score |
| body   | `text`, drawn as prose: a heading per section, bullets and numbered lists      |
| raw    | the exact `text` in a hidden `<textarea>`, so Copy keeps every character       |
| button | Copy: `navigator.clipboard.writeText` in the click, a select fallback          |
| reason | `why`, in a `<details>` under the sheet, open on the first sheet only          |
| tick   | a "Posted" checkbox: the sheet dims, the contents bar reads "2 of 7 posted"    |

- Sheets are in the brief's order. With four sheets or more, filter chips above them split the first
  sheet of each block from the rest.
- A snippet with no `score` has no meter and no reason: head, body and Copy only.
- Draw a sheet's sections as headings, its `-` lines as a list, its `1.` lines as an ordered list,
  the rest as paragraphs. Never in monospace.
- The raw text stays exact. Never reword, reorder or re-punctuate what the reader will paste.
- The tick state goes in `localStorage` inside `try/catch`, and the page works without it.
- A line that starts with `Problem:`, `Proposal:` or `Example:` has that word drawn as a bold label,
  `Problem:` in the warning colour, so the reader finds the problem first.

## Publish

Publish with the host's artifact tool, and republish to the same address when revising, never a new
one. Hand over the link. The page is private until the person shares it.
