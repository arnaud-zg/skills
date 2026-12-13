# 🪜 explain-climb

[📚 Docs home](../../../../docs/README.md) › [arnaud-zg](../../README.md) › **🪜 explain-climb**

**Explain anything once, and have your manager and your senior engineer both get it, like a good
teacher who starts with why it matters and goes deeper only for those who want to.**

A skill that explains a product, a change or an idea in one text that climbs. It opens with the
value in everyday words, then what it does and the idea behind it, then how the parts fit and what
it trades. Each reader stops when they have enough. The levels shape the order and never show on the
page.

## At a glance

- **What is it?** A way of explaining Claude follows: the value first, then one explanation from
  everyday words to the technical details
- **What does it work on?** A product, a pull request, a design, a concept, a README opening
- **How do I install it?** `/plugin install arnaud-zg --marketplace arnaud-zg/skills`, or
  `npx skills add arnaud-zg/skills --skill explain-climb` for any agent
- **How do I call it?** `/arnaud-zg:explain-climb <what> for <reader>`, or ask Claude to _explain
  this to my manager_
- **What does it need?** Nothing. No script, no network, no file written

## Which page do I need?

| If you want to…                       | Go to                            | It gives you                         |
| ------------------------------------- | -------------------------------- | ------------------------------------ |
| explain a first thing, step by step   | 🚀 [Tutorial](tutorial.md)       | one explanation, written and checked |
| explain for a reader, or a README     | 🛠️ [How-to guides](how-to.md)    | one recipe per kind of target        |
| look up the four steps and the rules  | 📖 [Reference](reference.md)     | the climb, the rules, the check      |
| understand why the levels stay hidden | 💡 [Explanation](explanation.md) | the research and the trade-offs      |

## 🔒 Know what you're installing

- **It is instructions only.** No script, no hook, no MCP server, no `allowed-tools`.
- **It writes text and edits nothing** unless you ask for the text to go into a file.

Read [`SKILL.md`](../../skills/explain-climb/SKILL.md) before installing it. Claude reads
`SKILL.md`, not this page.
