# The six steps

**Strictly in this order: what is removed is never improved, sped up or automated.**

All but the fourth are [The Algorithm](https://www.dvx.ventures/the-algorithm), the five steps used
at Tesla and SpaceX. The fourth is this skill's own.

## 1. Question

Challenge every requirement, rule, step, field, screen, approval and constraint:

- Why does this exist?
- Who owns it, as an `@` handle?
- What happens if we remove it?
- Is it a real constraint or legacy complexity?

**A requirement has an owner someone can ask**: a person (`@dana`) or a team alias
(`@acme/payments`). A bare name, such as "legal", reaches nobody. Take the handle from the
constraints, the request or `CODEOWNERS`. With none, say "owner not named" and make finding one the
question. Never guess one.

**Protected is not exempt.** What a constraint protects, or what looks like law, security or money,
is challenged like the rest, but only its owner can lift it: ask, never remove. The rest is legacy.

## 2. Remove

Delete everything that creates no meaningful value. **Prefer eliminating a step over making it
faster.**

**Start with the overhead**: what is done because it must be, and changes nothing for anyone. Then
what gives back only what it costs. Keep the effort for the few parts that give back far more.

**Say why it existed before it goes.** A reason that still holds makes it a question for its owner.

**Cut until some of it may come back.** If you never add back about 10%, you did not delete enough.
Name the boldest cuts, each with the sign that would prove it wrong. With none bold enough, go
through what is left once more. A cut that cannot be undone, such as deleted data, is a question.

Two things look like clutter and are not:

- **A port in front of something slow or varying**: a database, the network, the clock, money, a
  model. An interface that hides only pure code is clutter.
- **An error, empty or loading state** whose cause is still there.

## 3. Simplify

Make what remains radically simpler: fewer clicks, decisions, settings and things to remember. Use
smart defaults, progressive disclosure, one clear primary action, simple language and what the
context already knows. Design around **user intent**, not internal business structure.

## 4. Reimagine

Rebuild the experience from scratch if needed. Aim for a **10× improvement**, not an incremental
one, as counted. Ask repeatedly: **"What can disappear?"** Innovation comes from what is taken away,
not from more features.

## 5. Accelerate

**Shorten the whole cycle**, from the first request to the result in hand, not only the part on
screen. Mark where it waits and where problems surface too late. Fix what can lose data or block a
release first, then the longest wait, if the time saved is worth the work. Undo a shortcut that
saves no time. Then reduce handoffs, feedback loops, data entry and transitions. Show the result of
an action at once, and let slow work finish behind it.

## 6. Automate

Only now. Automate repetitive, predictable, error-prone work. Prefer **invisible automation**, which
removes work from the user without adding complexity.

## Final rules

- Never optimize something that should be removed.
- Never automate something that should be simplified.
- Never add complexity unless it creates clear user value.
