# 💡 Explanation

[📚 Docs home](../../../../docs/README.md) › [🪜 explain-climb](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · [📖 Reference](reference.md) · **💡
Explanation**

**Why the value comes first, and why the levels stay hidden.**

A text written for experts loses everyone else at the first sentence, and a text written for
beginners makes experts skim and miss the one detail they came for. Starting from the value and
going deeper sentence by sentence lets one text serve both, because each reader stops when they have
enough. To get something done, see the [How-to guides](how-to.md).

## What helps a newcomer slows an expert

Kalyuga, Ayres, Chandler and Sweller named it the expertise reversal effect (_Educational
Psychologist_, 2003): guidance that helps learners with little knowledge loses its value, and can
hurt, as they gain it. One flat text is always wrong for someone. A climb puts each reader's part
where they reach it.

## Readers stop when they have their answer

Developers reading documentation search, scan, and go back to work once they have the fact they
needed (Meng, Steinhardt and Schubert, _Communication Design Quarterly_, 2019). So the answer that
matters to most readers, what it does for them, comes first. Nielsen Norman Group calls the
interface version of this progressive disclosure: the essential first, the rest on demand.

## A labelled level reads like a form

A table of levels, or a heading for beginners, tells each reader where they belong, and that is not
always welcome. It also breaks the text into parts that repeat each other. The levels stay as a plan
for the writer. The reader sees one explanation that starts easy and goes deep.

| Shape                   | Gives                            | Costs                              |
| ----------------------- | -------------------------------- | ---------------------------------- |
| one text that climbs    | every reader, one read, no label | care to make each step stand alone |
| a table of levels       | quick to scan                    | reads as a form, repeats itself    |
| one text for one reader | simple to write                  | wrong for every other reader       |

## A comparison keeps only what survives at the reader's scale

A comparison is a small model, and a model is useful for what it leaves out: a map gets you across a
city because it drops the bricks and keeps the streets. Gentner's structure-mapping theory
(_Cognitive Science_, 1983) says the same of analogy: it helps when it carries the relations between
things, not how they look.

Physics gives the sharpest case. Near a phase transition, the point where a forest fire stops dying
out and crosses the whole forest, a toy grid of trees predicts how a real fire's reach grows. That
is universality: zoomed out, the details of the grid wash out and the behaviour stays. Yet the same
toy model gets the tipping point itself wrong, because that number depends on the grid. So a good
comparison is chosen for the question, and says which question it cannot answer.

| Comparison                    | Answers right                          | Cannot answer           |
| ----------------------------- | -------------------------------------- | ----------------------- |
| a fire drill, for a preflight | does the change break seeded rows      | is production data safe |
| a ledger, for event sourcing  | can I trust and replay the state       | how fast is a query     |
| a smoke detector, for a guard | will I hear about it before it spreads | where the fire started  |

One comparison is enough, carried as far as it holds. An official fuel figure explains a performance
proxy at every step: it compares cars (the value), because every car runs the same test (how it
works), it does not predict your own consumption (what it trades), and it is redone when the engines
change (the contract). A design note that added a city map and a pacer beside it made the reader
hold three models, and the pacer made a step look needed that was later removed.

## Rules we dropped, and why

- **A visible table of levels**: tried first in doc-compass, dropped because it made docs read as a
  form, which is what the climb is meant to avoid.
