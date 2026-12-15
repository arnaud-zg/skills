# Design principles

**Ten rules for the artifact page. The artifact adapter's skeleton implements them and links here;
this page does not name it, so the rules hold for any page that follows them.** Each rule names its
reason, so a host with its own style can keep the rule and change the look.

| #   | Rule                                                                                                                               | Why                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 1   | The TLDR is the lead paragraph. No eyebrow or kicker above the title.                                                              | The reader must know the answer before anything else.                          |
| 2   | Each block opens on its picture, then the one line the picture proves.                                                             | The eye lands on the proof first; the words check it.                          |
| 3   | Colour means status only: green exists today, amber new or under review, dashed later or unowned. Every state also carries a word. | Colour alone fails for some readers and in print.                              |
| 4   | Figures sit in one ruled strip, not a card each. Keep the unit; use tabular numbers.                                               | Four numbers read as one fact-set; cards make them compete.                    |
| 5   | Owners sit on the work. Names go on the steps, the people row shows avatars or initials, and unowned work gets one dashed circle.  | A reader asks "who does this?" before "what is this?"                          |
| 6   | Diagrams are Mermaid source, never hand-placed coordinates. Draw after `document.fonts.ready`.                                     | Coordinates go stale when a step is added; unwaited fonts clip labels.         |
| 7   | A comment renders as readable prose. Copy takes the exact raw text.                                                                | Monospace makes long comments hard to read; a reworded paste is a wrong paste. |
| 8   | Two typefaces at most, hairline borders, one soft shadow, one token block for light and dark.                                      | Depth and type are the house style; the tokens are where a host changes them.  |
| 9   | Grid tracks are `minmax(0, 1fr)`. A wide chart scrolls inside its own frame.                                                       | A plain `1fr` lets the widest child widen the whole page on a phone.           |
| 10  | No decorative motion.                                                                                                              | Motion on a one-minute read costs time without adding a fact.                  |

## Status pages

- Every status carries its word and one "Why:" line with its reason.
- Show when the page was last updated, and drop any line a later state replaced.
- Motion that shows a state change, such as a spinner turning into a tick, is allowed with a
  reduced-motion fallback. Rule 10 bans decoration only.

## Swapping the look

Change the tokens in the `:root` block (colours, the two typefaces, the shadow) and keep the rules.
Do not change the layout to change the look: rules 1 to 5 and 9 are about reading, not style.
