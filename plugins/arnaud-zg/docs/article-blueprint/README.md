# 🎙️ article-blueprint

[📚 Docs home](../../../../docs/README.md) › [arnaud-zg](../../README.md) › **🎙️ article-blueprint**

**Talk through an idea and end with an article that is yours, like a good editor who asks the hard
questions and never holds the pen.**

A skill that interviews you, turns your answers into a workbook of short writing quests, grades what
you write, then drafts only the text that connects your sentences.

## At a glance

- **What is it?** An interview coach for tech articles, in six phases
- **What does it work on?** An idea you can talk about, or a workbook you already started
- **How do I install it?** `/plugin install arnaud-zg --marketplace arnaud-zg/skills`, or
  [upload it to Claude chat](how-to.md#use-it-in-claude-chat)
- **How do I call it?** `/arnaud-zg:article-blueprint <link or idea>`, or ask Claude to _interview
  me for an article_
- **What does it need?** The Claude Docs connector, and a git repo for your articles in Claude Code

## Which page do I need?

| If you want to…                       | Go to                            | It gives you                        |
| ------------------------------------- | -------------------------------- | ----------------------------------- |
| start a first article, step by step   | 🚀 [Tutorial](tutorial.md)       | a workbook ready to fill            |
| use it in chat, resume, keep lessons  | 🛠️ [How-to guides](how-to.md)    | one recipe per task                 |
| look up the phases and the files      | 📖 [Reference](reference.md)     | the phases, the workbook, the files |
| understand why it won't write for you | 💡 [Explanation](explanation.md) | the reasons and the trade-offs      |

## 🔒 Know what you're installing

- **It holds instructions and two scripts.** `preflight.mjs` reads your repo and changes nothing.
  `snapshot.mjs` writes the article's files, in the folder it is given. To find the doc's export, it
  can read this session's transcript. Its `allowed-tools` lets only the skill's own scripts run
  without asking. No hook, no MCP server.
- **It writes to two places**: one Claude Doc, and your articles repo, where it commits the
  article's files. It never pushes or publishes.

Read [`SKILL.md`](../../skills/article-blueprint/SKILL.md) before installing it. Claude reads
`SKILL.md`, not this page.
