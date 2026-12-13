# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🪜 explain-climb](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**The call, the four steps of the climb, its rules and its check.** Source of truth:
[`SKILL.md`](../../skills/explain-climb/SKILL.md).

## Call

| Form                                             | Where                    |
| ------------------------------------------------ | ------------------------ |
| `/arnaud-zg:explain-climb <what> [for <reader>]` | Claude Code plugin       |
| `/explain-climb <what> [for <reader>]`           | installed via skills CLI |

## The climb

| Step | Says                                            | Terms                        |
| ---- | ----------------------------------------------- | ---------------------------- |
| 1    | the value in everyday words, often a comparison | none                         |
| 2    | what it does, and the idea that makes it work   | the first, each defined      |
| 3    | how the parts fit, and what it trades           | those of someone who uses it |
| 4    | the exact contract, edge cases, decisions       | linked, not repeated         |

## Rules

- The levels never show: no "for beginners", no table of levels, no level heading.
- Each step stands alone.
- The first sentence says what the reader gets, never "X is a tool that…".
- A comparison keeps what matters for the reader's question, is everyday and concrete, and the text
  names a question it cannot answer.
- One comparison, carried up the climb: where it stops holding is the next step.
- Jargon enters only at the step that needs it.
- Every fact is read from the target.

## Check

1. The first sentence alone tells someone outside the field what it is for.
2. It opens with what the reader gets.
3. No level label.
4. Every technical term is defined at its first use.
5. The comparison answers one question right and names one it cannot.

## Example

[`migration-preflight.md`](../../examples/explain-climb/migration-preflight.md), checked by
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts).
