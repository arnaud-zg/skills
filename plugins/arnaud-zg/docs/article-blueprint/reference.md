# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**The call, the six phases, the workbook and the files.** Source of truth:
[`SKILL.md`](../../skills/article-blueprint/SKILL.md) and
[`workbook.md`](../../skills/article-blueprint/workbook.md).

## Call

| Form                                           | Where                    |
| ---------------------------------------------- | ------------------------ |
| `/arnaud-zg:article-blueprint <idea or link>`  | Claude Code plugin       |
| `/article-blueprint <idea or link>`            | installed via skills CLI |
| "Use article-blueprint", then the idea or link | Claude chat              |

## Phases

| Phase            | Ends when                                          | Saves         |
| ---------------- | -------------------------------------------------- | ------------- |
| 1. Pre-flight    | the connector, the repo and the time box are ready |               |
| 2. Interview     | the list of gaps has been gone through             |               |
| 3. Workbook      | the Claude Doc is built                            | `workbook.md` |
| 4. Exam          | every answer box and paste zone passes             |               |
| 5. Fill the gaps | you agree with every line marked `[Claude]`        | `article.md`  |
| 6. Lessons       | your three answers are recorded                    | `LESSONS.md`  |

## Marks

| Mark                  | Means                                          |
| --------------------- | ---------------------------------------------- |
| `(Claude suggestion)` | an idea that did not come from you             |
| `[Claude]`            | a passage Claude wrote, removed once you agree |
| estimate, impression  | a claim with no measured number behind it      |

## Files

Your repo's own rules win. Without any:

```text
articles/
├── LESSONS.md
└── <yyyy-mm>-<slug>/
    ├── workbook.md
    ├── article.md
    ├── assets/    # visuals and cover
    └── data/      # JSON results of the measurement prompts
```

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one measurement prompt,
before anyone fills them.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) checks that each holds
every field of the template.
