# 💡 Explanation

[📚 Docs home](../../../../docs/README.md) › [🔍 glance-audit](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · [📖 Reference](reference.md) · **💡
Explanation**

**Why an audit keeps so little.**

Most reviews list everything they notice, and the point that matters drowns among fair but minor
ones. The skill reads a document, plan or pull request through seven lenses, then keeps only
findings that are real, not already covered and not yet raised, with the most severe first. Every
quote is checked against the source before anything is shown, and the skill never posts: the person
decides what to send. To get something done, see the [How-to guides](how-to.md).

**A reviewer is trusted for what they leave out: one critical point beats ten fair ones.**

```mermaid
flowchart TB
  a["7 lenses: find every candidate"] --> b["3 tests: real, not covered, not raised"]
  b --> c["Keep rule: the most severe leads"] --> d["Quotes checked against the source"]
```

## Many lenses, few findings

Seven lenses look everywhere so nothing is missed, and most find nothing. Three tests then drop:

- the hunch;
- the point the source already answers;
- the point a reviewer already made, credited instead of repeated.

## One point leads

A list of equals makes the reader rank it. So every critical point is kept, and otherwise only the
most severe. The rest is folded as _can wait_, never lost. Nothing is rated up to fill the page.

## A quote the reader can place

A comment is pasted on a passage, so its quote must be that passage, word for word, and occur once.
The check holds it against the source text, never the context, so a comment always has an anchor.

## It judges; others render and post

The judgement is the skill's, the form is [glance-first](../glance-first/README.md)'s, and posting
is the reader's. Keeping those apart is what lets it read a pull request without ever touching it.

doc-compass audits a doc set's structure. glance-audit challenges what one source claims.
