# The brief

**One JSON object every target is drawn from.** It holds the substance; the target's adapter holds
the form. [scripts/check-brief.mjs](../scripts/check-brief.mjs) holds these limits on a file.

## The shape

| Field        | Holds                                                                                                     | Limit                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `title`      | a name for the work                                                                                       | 4 words                                                                     |
| `target`     | where it lands: a target the [entry](../SKILL.md#ports) names                                             | required                                                                    |
| `tldr`       | the answer, first: "Good idea. One thing to fix."                                                         | 25 words                                                                    |
| `numbers`    | the key figures, each `{value, label}`: `{"value": "3x", "label": "faster cold start"}`                   | 4; a digit in each value; label 5 words; `[]` only when the work holds none |
| `blocks`     | each a `heading`, a `line`, a `picture`, and an optional `copy` list                                      | 1 to 4                                                                      |
| `heading`    | what the block is about                                                                                   | 6 words                                                                     |
| `line`       | the one sentence the picture proves                                                                       | 15 words                                                                    |
| `picture`    | `{kind: "mermaid", source}`, `{kind: "table", rows}`, `{kind: "image", src, alt}`, or `{kind: "none"}`    | tables: 3 columns; images: `alt`; never `none` in the first block           |
| `copy`       | `{label, text}` snippets a reader may want to paste, plus `score` and `why` when the author is rated      | both fields filled; `score` 1 to 10 in halves, always with its `why`        |
| `people`     | optional: who owns the work, each `{name, role, avatar}`. The avatar is a picture address, never an email | 6; `name` required                                                          |
| `fold`       | `{heading, text}` entries, collapsed, outside the minute                                                  | 2 entries                                                                   |
| `sources`    | `read` (a list, not empty), `notRead` (a list, `[]` when nothing), `notTested` (text)                     | all three                                                                   |
| `convention` | optional: a caller's own format, held on top of the brief, by [convention.md](convention.md)              | its sections fit the blocks                                                 |

```json
{
  "title": "Release gate moves",
  "target": "pr-description",
  "tldr": "The release check now runs before the build ships, so a broken build never reaches users.",
  "numbers": [
    { "value": "0", "label": "broken builds shipped since" },
    { "value": "1 step", "label": "moved, nothing else" }
  ],
  "blocks": [
    {
      "heading": "The check runs earlier",
      "line": "One step moved; nothing else in the release changed.",
      "picture": {
        "kind": "mermaid",
        "source": "flowchart LR\n  a[Build] --> b[\"NEW: Check\"] --> c[Ship]"
      }
    }
  ],
  "sources": {
    "read": ["the diff"],
    "notRead": [],
    "notTested": "The release was not run end to end."
  }
}
```

## The numbers

The numbers are the second thing read, so pull them before writing anything else: counts, sizes,
durations, percentages, money, before and after. Keep the ones that carry the answer, at most four,
largest effect first. A value holds its unit (`120 ms`, `3x`, `-40%`); a before and after is one
figure, `12 → 3`. Every figure comes from something read: a figure nobody measured is left out, and
a guess says so in its label. `[]` says, on purpose, that the work holds no figure.

## The budget

At most 200 words, under one minute. What is read counts: the title, the TLDR, the numbers, every
heading, every line and every table cell. What is looked at does not: Mermaid source, an image, copy
snippets and the fold.

How plain to write it, and what is too much: [words.md](words.md).
