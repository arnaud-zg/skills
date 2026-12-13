---
name: explain-climb
description:
  Explains anything so every reader gets it. The value comes first, in everyday words, then one
  explanation climbs from there to the technical details, so a non-technical reader and an expert
  each stop where they have enough. The levels shape the order and never show on the page. Use when
  asked to "explain this", "explain it simply", "explain it to my manager" or "to a non-technical
  person", "what is the value", "pitch it", to open a README, a docs home or an explanation page, or
  whenever the readers' expertise is mixed or unknown.
argument-hint: "[<what to explain>] [for <reader>]"
---

# Explain Climb

**Say what it does for the reader first, then climb.** Readers arrive knowing very different
amounts, and guidance that helps a newcomer slows an expert (why: the expertise reversal effect,
below). So one explanation starts where anyone can follow and goes deeper, sentence after sentence,
and each reader stops when they have enough. The target is the argument, or what the conversation
points at. Read it first: a file, the code or the docs, so every claim is true.

## The climb

Four steps, in this order. An expert explains one idea to a child, then a student, then a peer.

1. **The value, in everyday words.** What changes for the reader: the problem gone, the time saved,
   the risk caught. Often with a comparison from daily life: "like a smoke detector for migrations".
   Someone outside the field can repeat it.
2. **What it does, and the idea that makes it work.** The first technical terms, each defined where
   it appears. One picture when the idea is a flow.
3. **How the parts fit, and what it trades.** For the reader who uses it already.
4. **The exact contract, the edge cases, the decisions.** Often in a reference: link it rather than
   repeat it.

When the person names a reader ("for my manager", "for the team's engineers"), climb as far as that
reader needs, and offer the next step in one line.

## Rules

- **The levels never show.** No "for beginners", no "ELI5", no table of levels, no "Level 1"
  heading. The reader sees one explanation that starts easy and goes deep.
- **Each step stands alone.** A reader who stops after the first sentence leaves with something
  true, not a teaser.
- **Value, not features.** The first sentence says what the reader gets, never "X is a tool that…".
- **A comparison keeps what matters for the reader's question, and drops the rest.** It is everyday
  and concrete, picked so what it predicts at that scale is true: a map keeps the streets, not the
  bricks. The text names a question it cannot answer, at the step where it stops holding.
- **One comparison, carried up the climb.** Extend the first one rather than add another at each
  step: each new one is another model to hold. Where it stops holding is the next step.
- **Jargon enters only at the step that needs it**, defined where it first appears.
- **Every fact is read from the target**, never recalled: a number, a name, a limit.

## Check before handing it over

1. Read the first sentence alone. Can someone outside the field say what it is for?
2. Does it open with what the reader gets, not with what the thing is?
3. Search the text for a level label. There is none.
4. Is every technical term defined at its first use?
5. Name one question the comparison answers right and one it cannot. If either is missing, pick
   another comparison.

If `plain-language` is installed, write each sentence by it at the standard level.

## Why

- **Expertise reversal effect** (Kalyuga, Ayres, Chandler and Sweller, _Educational Psychologist_,
  2003): guidance that helps a novice loses its value, and can hurt, as the reader gains knowledge.
- **Structure-mapping** (Gentner, _Cognitive Science_, 1983): an analogy helps when it carries the
  relations between things, not how the things look, so a comparison is judged by what it predicts.
- **Progressive disclosure** (Nielsen Norman Group): the essential first, the rest on demand.
- **Developers search, scan and stop** once they have their answer (Meng, Steinhardt and Schubert,
  _Communication Design Quarterly_, 2019), so the answer leads.
