---
name: radical-simplify
description:
  Rebuilds a process, product or UI into the simplest, fastest, clearest version by working strictly
  through Question, Remove, Simplify, Reimagine, Accelerate, Automate. Use when asked to "simplify",
  "streamline", "cut the steps", "make it 10x simpler", "rethink this flow from first principles",
  "radically optimize" a process, workflow, feature, screen or onboarding, or when
  "/arnaud-zg:radical-simplify" is typed.
argument-hint: "[process, product, screen or file to optimize]"
---

# Radical Simplify

**The cheapest step is the one that no longer exists.** The skill rebuilds its target into the
simplest, fastest and clearest version that still does the job, and proves it with a count. The
method is [The Algorithm](https://www.dvx.ventures/the-algorithm), plus one step for the experience.

The target is the argument, or what the conversation points at: a described process, a product, a
screen, a flow in the code. If there is no target, ask for one and stop.

## Verb

| Verb         | Does                                                             | File                                   |
| ------------ | ---------------------------------------------------------------- | -------------------------------------- |
| **simplify** | reads the target, works the six steps in order, hands a redesign | [verbs/simplify.md](verbs/simplify.md) |

Read the verb's file and follow it. It proposes; it never edits the target.

## Ports

Two questions are asked of the world: how the target is read (`subject`), and what must stay in it
(`constraints`). Each run works with no adapter given, and a project can drop in its own.
[ports/PORTS.md](ports/PORTS.md) says how.

## Map

- [domain/steps.md](domain/steps.md): read before working the steps. What each one asks, and the
  final rules.
- [domain/output.md](domain/output.md): read before writing the result. Its sections and its count.
- [ports/PORTS.md](ports/PORTS.md): read when picking the subject or looking for constraints.
