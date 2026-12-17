<h1 align="center">🧰 skills</h1>

**Give your coding agent the habits of a careful engineer, like docs that stay true and tests that
catch real bugs, and install them once in every agent you use.**

Arnaud Zheng's Agent Skills (`SKILL.md`) for documentation, tests, skill linting, reviews and
writing. They install with a version and uninstall cleanly in
[Claude Code](https://claude.com/claude-code), [Codex](https://developers.openai.com/codex),
[Cursor](https://cursor.com), [GitHub Copilot CLI](https://docs.github.com/copilot) and any other
agent that reads `SKILL.md`, instead of being copy-pasted into each agent's folder. Every skill here
is linted, tested and versioned.

## Available skills

The Agent Skills ship in the `arnaud-zg` plugin. Pick one by what you want to do; what each needs
and how to call it are in the [plugin's skills table](./plugins/arnaud-zg/README.md#skills). Its
maturity says how far to trust it: [why, and what comes next](./.maturity-score/README.md).

| When you want to…                                                                      | Use                                                                                     | Maturity                                                                                                          |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Write an Agent Skill and lint it                                                       | [`hexagonal-skill-builder`](./plugins/arnaud-zg/docs/hexagonal-skill-builder/README.md) | [![hexagonal-skill-builder maturity](./.maturity-score/hexagonal-skill-builder.svg)](./.maturity-score/README.md) |
| Keep a codebase's core free of its database and tools: hexagonal, clean architecture   | [`hexagonal-architecture`](./plugins/arnaud-zg/docs/hexagonal-architecture/README.md)   | [![hexagonal-architecture maturity](./.maturity-score/hexagonal-architecture.svg)](./.maturity-score/README.md)   |
| Write and check Diataxis docs, with examples a test runs                               | [`doc-compass`](./plugins/arnaud-zg/docs/doc-compass/README.md)                         | [![doc-compass maturity](./.maturity-score/doc-compass.svg)](./.maturity-score/README.md)                         |
| Plan, write or audit tests: mostly integration, a few unit and end to end              | [`testing-trophy`](./plugins/arnaud-zg/docs/testing-trophy/README.md)                   | [![testing-trophy maturity](./.maturity-score/testing-trophy.svg)](./.maturity-score/README.md)                   |
| Lower the Big O of slow code, O(n²) to O(n), proven by your tests                      | [`big-o-optimizer`](./plugins/arnaud-zg/docs/big-o-optimizer/README.md)                 | [![big-o-optimizer maturity](./.maturity-score/big-o-optimizer.svg)](./.maturity-score/README.md)                 |
| Cut a process, product or UI down to its simplest version                              | [`radical-simplify`](./plugins/arnaud-zg/docs/radical-simplify/README.md)               | [![radical-simplify maturity](./.maturity-score/radical-simplify.svg)](./.maturity-score/README.md)               |
| Turn any work into a one-minute read: TLDR, key numbers, one diagram per point         | [`glance-first`](./plugins/arnaud-zg/docs/glance-first/README.md)                       | [![glance-first maturity](./.maturity-score/glance-first.svg)](./.maturity-score/README.md)                       |
| Get a sceptical review of a doc, plan or PR, with comments ready to paste              | [`glance-audit`](./plugins/arnaud-zg/docs/glance-audit/README.md)                       | [![glance-audit maturity](./.maturity-score/glance-audit.svg)](./.maturity-score/README.md)                       |
| Write any output in plain language, after Simplified Technical English (STE)           | [`plain-language`](./plugins/arnaud-zg/docs/plain-language/README.md)                   | [![plain-language maturity](./.maturity-score/plain-language.svg)](./.maturity-score/README.md)                   |
| Explain anything so a manager and an engineer both get it: the value first, then climb | [`explain-climb`](./plugins/arnaud-zg/docs/explain-climb/README.md)                     | [![explain-climb maturity](./.maturity-score/explain-climb.svg)](./.maturity-score/README.md)                     |
| Turn ideas you talk through into an article in your own words                          | [`article-blueprint`](./plugins/arnaud-zg/docs/article-blueprint/README.md)             | [![article-blueprint maturity](./.maturity-score/article-blueprint.svg)](./.maturity-score/README.md)             |
| After a session, find what made the skills slow or costly and fix them                 | [`skill-retro`](./plugins/arnaud-zg/docs/skill-retro/README.md)                         | [![skill-retro maturity](./.maturity-score/skill-retro.svg)](./.maturity-score/README.md)                         |
| Commit, open and stack pull requests by your project's rules, never force-pushing      | [`stack-and-ship`](./plugins/arnaud-zg/docs/stack-and-ship/README.md)                   | [![stack-and-ship maturity](./.maturity-score/stack-and-ship.svg)](./.maturity-score/README.md)                   |

## Install

One repository, one manifest per agent, the same skills behind each:

| Agent                        | Install                                                                                                     | Reads                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Claude Code                  | `/plugin install arnaud-zg --marketplace arnaud-zg/skills`                                                  | `.claude-plugin/`                    |
| Codex                        | `codex plugin marketplace add arnaud-zg/skills`, then install `arnaud-zg` from `/plugins`                   | `.agents/plugins/`, `.codex-plugin/` |
| GitHub Copilot CLI           | `copilot plugin marketplace add arnaud-zg/skills`, then `copilot plugin install arnaud-zg@arnaud-zg-skills` | `.claude-plugin/`                    |
| Cursor                       | add `arnaud-zg/skills` as a plugin marketplace in Cursor's settings                                         | `.cursor-plugin/`                    |
| Gemini CLI, OpenCode, others | `npx skills add arnaud-zg/skills --skill <name>`                                                            | `SKILL.md` folders                   |

Each plugin's README shows how to pin the version you reviewed, and how to give it to a whole team.

## ⚠️ Read before installing

A plugin's hooks run shell commands on your machine and its MCP servers talk to remote endpoints,
with no sandbox. Read `hooks/`, `.mcp.json` and `dependencies` before installing anything, here or
anywhere else.

## 📚 Documentation

Start at the **[documentation home](./docs/README.md)**: a map of every page. The docs follow
[Diataxis](https://diataxis.fr/): one page per reader need. The pages below cover writing and
shipping plugins in this repository; each plugin's own `docs/` covers using it.

- 🚀 **[Tutorial](./docs/tutorial.md)**: build and install your first plugin, end to end.
- 🛠️ **[How-to guides](./docs/how-to.md)**: add a skill, agent, hook, MCP server or dependency;
  document it; test locally; release; rename.
- 📖 **[Reference](./docs/reference.md)**: every manifest field, component discovery rule, and CLI
  command.
- 💡 **[Explanation](./docs/explanation.md)**: what skills, plugins and marketplaces are, and why
  the layers are split that way.

## 🔧 Tooling

Prettier, ESLint, TypeScript, remark, commitlint and Lefthook all come from
[`@arnaud-zg/configs`](https://github.com/arnaud-zg/configs). See
[CONTRIBUTING.md](./CONTRIBUTING.md) to make a change.

## License

MIT
