# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [✂️ radical-simplify](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**Point radical-simplify at the right target.**

One recipe per kind of target. For a first run, see the [Tutorial](tutorial.md).

- [Simplify a screen or a component in code](#simplify-a-screen-or-a-component-in-code)
- [Simplify a flow that spans several files](#simplify-a-flow-that-spans-several-files)
- [Simplify a process written in a doc](#simplify-a-process-written-in-a-doc)
- [Keep a constraint that must stay](#keep-a-constraint-that-must-stay)
- [Protect a project's rules on every run](#protect-a-projects-rules-on-every-run)
- [Get it to fire without the slash command](#get-it-to-fire-without-the-slash-command)

## Simplify a screen or a component in code

Name the file, so the skill reads what exists instead of guessing:

```text
/arnaud-zg:radical-simplify src/checkout/CheckoutForm.tsx
```

The Question table then lists the real fields and actions in that file. Ask for the code change
afterwards, as a separate request, once you agree with the redesign.

## Simplify a flow that spans several files

Name the entry point and say where the flow ends:

```text
/arnaud-zg:radical-simplify the signup flow, from app/signup/page.tsx to the welcome email
```

## Simplify a process written in a doc

Point it at the doc, or paste the steps:

```text
/arnaud-zg:radical-simplify docs/release.md
```

## Keep a constraint that must stay

For one run, say so in the request: "the legal consent checkbox stays". The skill still questions
it, but never removes it: the verdict is "keep", or "ask its owner" when removing it would gain
something.

## Protect a project's rules on every run

Drop `.agents/adapters/radical-simplify/constraints.<name>.md` at the root of the project:

```markdown
---
fulfils: constraints
---

# constraints · shop

| Stays                        | Owner            | Rule                            |
| ---------------------------- | ---------------- | ------------------------------- |
| the port before each payment | `@acme/payments` | `docs/architecture.md#payments` |
| the consent checkbox         | `@sam`           | `docs/privacy.md#consent`       |

## After approval

Make the change with the team's code conventions skill, then run its review.
```

Write the owner as an `@` handle, as in `CODEOWNERS`: a person (`@sam`) or a team
(`@acme/payments`). The skill reports a bare name, such as "legal", as "owner not named". Link each
rule, never copy it: the page that states it stays its only home. The skill finds the file on its
next run and names it in the **Protected** line.

## Get it to fire without the slash command

Ask in words it listens for. Examples: _make this radically simpler_, _streamline this flow_, _cut
the steps_, _make it 10x simpler_, _rethink this from first principles_.

## Example

[`examples/radical-simplify/onboarding.md`](../../examples/radical-simplify/onboarding.md): an
onboarding flow walked through the six steps.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs it.

[`constraints.shop.md`](../../examples/radical-simplify/adapters/constraints.shop.md): a project's
constraints, ready to copy.
