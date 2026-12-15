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

## Steps

1. **Find what is protected**: the `constraints` in `.agents/adapters/radical-simplify/` at the
   project's root, even when nobody mentions them, and any the person states. How:
   [ports/PORTS.md](ports/PORTS.md).
2. **Read** the target by the table below, so every step works on what exists, not on a guess.
3. **Count** what it has today, and its cycle time when the lengths are known.
4. **Find the reasons** for each element that may go. Keep the words found with their source, or the
   places searched when nothing turned up.
5. **Work the six steps** of [domain/steps.md](domain/steps.md), strictly in order. Each step works
   only on what survived the one before.
6. **Count again**, from the proposal.
7. **Hand over** in the shape of [domain/output.md](domain/output.md), then stop. Changing the
   target is a separate request, once the person agrees.

| Target                      | Read                                               | Count                                       | Look for reasons in                             |
| --------------------------- | -------------------------------------------------- | ------------------------------------------- | ----------------------------------------------- |
| a process, a doc, a product | the description, and any form or script it names   | steps, handoffs, approvals, fields, waits   | the doc, the policy it cites, its history       |
| a screen, a form            | the component, its children, the screens around it | screens, fields, buttons, decisions, clicks | comments, tests, the commit that added it       |
| the shape of code           | the files, who calls them, their tests             | files, layers crossed, settings, branches   | comments, tests, decision records, `git log -S` |
