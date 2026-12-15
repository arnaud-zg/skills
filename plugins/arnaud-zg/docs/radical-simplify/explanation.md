# 💡 Explanation

[📚 Docs home](../../../../docs/README.md) › [✂️ radical-simplify](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · [📖 Reference](reference.md) · **💡
Explanation**

**Why the order is strict.**

Most improvements speed up steps that should not exist. The skill asks first whether each step,
field or rule should be there at all, removes what has no reason, and only then simplifies,
redesigns, speeds up and automates what is left. The six steps run in strict order, so nothing gets
optimised that should have been removed and nothing gets automated that should have been simplified.
To get something done, see the [How-to guides](how-to.md).

## Where the method comes from

The order is [The Algorithm](https://www.dvx.ventures/the-algorithm), the five steps Elon Musk used
at Tesla and SpaceX, taught by Jon McNeill, a former president of Tesla: question every requirement,
delete, simplify and optimize, accelerate cycle time, automate.

| The Algorithm               | This skill   |
| --------------------------- | ------------ |
| Question every requirement  | 1 Question   |
| Delete every possible step  | 2 Remove     |
| Simplify and optimize       | 3 Simplify   |
| none: this skill's addition | 4 Reimagine  |
| Accelerate cycle time       | 5 Accelerate |
| Automate                    | 6 Automate   |

Reimagine is here because most targets have a screen, and a screen trimmed field by field keeps its
old shape. Two more rules come from
[Walter Isaacson's account of it](https://fs.blog/elon-musk-the-algorithm/). Each requirement
carries a person's name. And if you never add back about 10% of what you deleted, you did not delete
enough.

The skill departs from it in two more ways. It never removes a protected rule by itself. It
proposes, so the owner decides. And an owner can be a team alias, such as `@acme/payments`, where
The Algorithm wants one person: what matters here is that someone answers.

## The cheapest step is the one that no longer exists

Speeding up a step still leaves it to build, test, explain and maintain. Removing it costs nothing
afterwards. So the method asks whether something should exist before it asks how to make it better,
and every later step works only on what survived.

## Automating first locks the mess in

Automation is the most expensive step to undo: it turns today's process into code. Automate a step
that should have been removed and the waste becomes permanent and invisible. That is why automation
comes last, after the process has been questioned, cut, simplified, redesigned and sped up.

## Simple is designed around intent

Most complexity mirrors how an organisation is built, one screen per team, one approval per
department. The Simplify and Reimagine steps redraw the flow around what the user is trying to do.
This is why the skill favours defaults, context and one primary action over options.

## Why a removal needs a reason

A step that looks useless is sometimes there because something once went wrong. So the skill looks
for why each element exists before it removes it, and shows the words it found or the places it
searched. A project can also protect its own rules in a constraints file. A protected rule is still
questioned, but the question goes to its owner, by `@` handle. A bare department name cannot explain
a rule or agree to lift it; whoever answers the handle can.

## Why a fixed output

A model asked to "simplify" tends to polish what is there. A section per step makes each one
visible, so you can see what was questioned and removed, not only the final design. The count is
read from the original and the proposal, never estimated, so the claimed gain can be checked.

The output used to close on "obvious, effortless, exceptionally well designed". Those words carry no
fact, and the words a skill asks for are the words its output carries. The count replaces them: it
says how much simpler, and anyone can check it.

## Why it proposes and does not edit

A redesign is a decision for a person. The skill writes it. Changing the code is a separate request
once you agree.
