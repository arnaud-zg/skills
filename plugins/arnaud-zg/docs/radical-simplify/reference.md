# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [✂️ radical-simplify](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

## Call

| Form                                   | Where                    |
| -------------------------------------- | ------------------------ |
| `/arnaud-zg:radical-simplify <target>` | Claude Code plugin       |
| `/radical-simplify <target>`           | installed via skills CLI |

`<target>` is a description, a file path or a flow. With no target, the skill asks for one and
stops.

## Steps

Strictly in this order. Each step works only on what survived the one before.

| Step         | Does                                                                          |
| ------------ | ----------------------------------------------------------------------------- |
| 1 Question   | challenges every requirement, rule, step, field, screen, approval             |
| 2 Remove     | deletes what creates no meaningful value, and prefers deleting to speeding up |
| 3 Simplify   | smart defaults, progressive disclosure, one primary action, simple language   |
| 4 Reimagine  | rebuilds the experience from scratch, aiming for 10×. It asks what can vanish |
| 5 Accelerate | cuts waiting, clicks, handoffs, data entry and transitions                    |
| 6 Automate   | automates repetitive, predictable, error-prone work, invisibly, and only now  |

## Rules

- Never optimize something that should be removed.
- Never automate something that should be simplified.
- Never add complexity unless it creates clear user value.

## Output

| Section    | Holds                                                               |
| ---------- | ------------------------------------------------------------------- |
| Question   | a table: element, reason to exist, verdict (keep, remove, owner)    |
| Remove     | what goes, and what breaks, or "nothing"                            |
| Simplify   | what remains, made simpler                                          |
| Reimagine  | the new experience, as steps or an ASCII sketch                     |
| Accelerate | the waits and transitions cut                                       |
| Automate   | what runs on its own, and its trigger                               |
| Closing    | a before → after count (counted, never estimated), the first change |

Written at the `standard` level of plain-language, and each list of actions at `strict`, when that
skill is installed. Without it: sentences under 25 words, actions under 20, each action starting
with a verb.

## Files

| File                                                                   | Role                                        |
| ---------------------------------------------------------------------- | ------------------------------------------- |
| [`SKILL.md`](../../skills/radical-simplify/SKILL.md)                   | finds the target, names the verb            |
| [`verbs/simplify.md`](../../skills/radical-simplify/verbs/simplify.md) | the procedure, from reading to handing over |
| [`domain/steps.md`](../../skills/radical-simplify/domain/steps.md)     | the six steps and the final rules           |
| [`domain/output.md`](../../skills/radical-simplify/domain/output.md)   | the sections and the count                  |
| [`evals/simplifies-a-flow`](../../evals/simplifies-a-flow/prompt.md)   | fires, keeps the order, counts              |

## Example

[`examples/radical-simplify/onboarding.md`](../../examples/radical-simplify/onboarding.md): an
onboarding flow walked through the six steps.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs it.
