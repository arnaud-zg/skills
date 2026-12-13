# 💡 Explanation

[🏠 Home](README.md) · [🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) ·
[📖 Reference](reference.md) · **💡 Explanation**

**Why {product} works the way it does.** To get something done, see the [How-to guides](how-to.md).

<!-- Each heading states a principle as a sentence, then argues it. Name the alternatives and why
     they lost. Prose carries the argument here, but break it where the content changes shape: a
     flow is a diagram, a trade-off is a table. A design choice worth recording gets an ADR. -->

## {A principle, stated as a sentence}

{The reasoning in two or three sentences: what it buys.}

```mermaid
flowchart LR
  A["{input}"] --> B["{what happens}"] --> C["{result}"]
```

{What it costs, and what was tried first.}

## {Another principle}

| Option        | Buys      | Costs         |
| ------------- | --------- | ------------- |
| {chosen}      | {benefit} | {cost}        |
| {alternative} | {benefit} | {why it lost} |

Decided in [ADR-001](adr/ADR-001-record-architecture-decisions.md).

## Rules we dropped, and why

<!-- Keep this. A rule removed with its reason is not added back by the next person. -->

- **{rule}**: {why it was dropped, and what it cost while it lived}.
