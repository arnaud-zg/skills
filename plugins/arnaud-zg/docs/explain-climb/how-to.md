# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [🪜 explain-climb](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**Explain for one reader, open a README, and use it from another skill.** New here? Start with the
[Tutorial](tutorial.md).

- [Explain for a named reader](#explain-for-a-named-reader)
- [Open a README or a docs home](#open-a-readme-or-a-docs-home)
- [Use it from another skill](#use-it-from-another-skill)

## Explain for a named reader

Name the reader after `for`:

```text
/arnaud-zg:explain-climb the new billing flow for the finance team
```

The text climbs only as far as that reader needs, then offers the next step in one line.

## Open a README or a docs home

1. Ask for the opening of the README, not the whole page.
2. Put the first sentence in bold under the title.
3. Keep what the project is and how it works for the next paragraph.

Compare with [`migration-preflight.md`](../../examples/explain-climb/migration-preflight.md): its
first sentence is the value, its second paragraph the mechanism.

## Use it from another skill

Add one line where the other skill writes for readers of mixed expertise:

```markdown
Open with the value, by explain-climb if installed: what the reader gets, then the details.
```

`doc-compass`, `glance-first` and `stack-and-ship` do this.

## Example

[`migration-preflight.md`](../../examples/explain-climb/migration-preflight.md): a tool explained
from its value to its trade-off.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) checks that it opens
on the value, labels no level, and holds the plain-language standard level.
