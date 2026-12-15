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

Strictly in this order. Each step works only on what survived the one before. All but the fourth are
[The Algorithm](explanation.md#where-the-method-comes-from).

| Step         | Does                                                                                                 |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| 1 Question   | challenges every requirement, rule, step, field, screen, approval                                    |
| 2 Remove     | deletes what creates no meaningful value, and prefers deleting to speeding up                        |
| 3 Simplify   | smart defaults, progressive disclosure, one primary action, simple language                          |
| 4 Reimagine  | this skill's own step: rebuilds the experience from scratch, aiming for 10×. It asks what can vanish |
| 5 Accelerate | shortens the whole cycle, from request to result, longest wait first                                 |
| 6 Automate   | automates repetitive, predictable, error-prone work, invisibly, and only now                         |

## Rules

- Never remove what a constraint protects. Ask its owner.
- Never optimize something that should be removed.
- Never automate something that should be simplified.
- Never add complexity unless it creates clear user value.

## Ports

| Port          | How many  | Answers                                     | Built in                                  |
| ------------- | --------- | ------------------------------------------- | ----------------------------------------- |
| `subject`     | one       | how the target is read, and what is counted | `process` (the default), `screen`, `code` |
| `constraints` | any count | what must stay, and who can lift it         | none                                      |

A project's own go in `.agents/adapters/radical-simplify/<port>.<name>.md`. The skill picks the
`subject` from the target.

## Output

| Part           | Holds                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------- |
| Before → after | the count, never estimated, and the cycle time or "not measured"                          |
| First change   | the one to make first                                                                     |
| Protected      | the constraints applied and where they came from, or "none given"                         |
| Question       | a table: element, why it exists with its source, verdict (keep, remove, ask its owner)    |
| Remove         | what goes, what breaks or "nothing", and which cuts may come back, with the sign to watch |
| Simplify       | what remains, made simpler                                                                |
| Reimagine      | the new experience, as steps or an ASCII sketch                                           |
| Accelerate     | the waits and transitions cut                                                             |
| Automate       | what runs on its own, and its trigger                                                     |
| Next step      | how to make the change once you agree                                                     |

Written at the `standard` level of plain-language, and each list of actions at `strict`, when that
skill is installed. Without it: sentences under 25 words, actions under 20, each action starting
with a verb.

## Files

| File                                                                                       | Role                                         |
| ------------------------------------------------------------------------------------------ | -------------------------------------------- |
| [`SKILL.md`](../../skills/radical-simplify/SKILL.md)                                       | finds the target, names the verb             |
| [`verbs/simplify.md`](../../skills/radical-simplify/verbs/simplify.md)                     | the procedure, from reading to handing over  |
| [`domain/steps.md`](../../skills/radical-simplify/domain/steps.md)                         | the six steps and the final rules            |
| [`domain/output.md`](../../skills/radical-simplify/domain/output.md)                       | the sections and the count                   |
| [`ports/PORTS.md`](../../skills/radical-simplify/ports/PORTS.md)                           | the two questions an adapter answers         |
| [`adapters/subject.process.md`](../../skills/radical-simplify/adapters/subject.process.md) | reads a process, a doc or a product          |
| [`adapters/subject.screen.md`](../../skills/radical-simplify/adapters/subject.screen.md)   | reads a screen, a form, an onboarding        |
| [`adapters/subject.code.md`](../../skills/radical-simplify/adapters/subject.code.md)       | reads the shape of code                      |
| [`evals/simplifies-a-flow`](../../evals/simplifies-a-flow/prompt.md)                       | fires, keeps the order, counts               |
| [`evals/keeps-what-is-protected`](../../evals/keeps-what-is-protected/prompt.md)           | a protected port is asked about, not removed |
| [`evals/says-why-it-exists`](../../evals/says-why-it-exists/prompt.md)                     | a removal quotes the reason it found         |

## Example

[`examples/radical-simplify/onboarding.md`](../../examples/radical-simplify/onboarding.md): an
onboarding flow walked through the six steps.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs it.
