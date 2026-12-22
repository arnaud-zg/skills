# @arnaud-zg/skills

**Give every coding agent on your machine the habits of a careful engineer, with one command.**

```sh
npx @arnaud-zg/skills install
```

It finds your agents (Claude Code, Codex, Cursor, Copilot, Gemini CLI and more) and installs every
skill of [arnaud-zg/skills](https://github.com/arnaud-zg/skills) in them, for all your projects.
Restart your agent, then say _audit this_ or _explain this simply_.

Keep the `@`: without it, npm looks for a GitHub repository instead.

| To…                         | Run                                                  |
| --------------------------- | ---------------------------------------------------- |
| update the skills           | `npx @arnaud-zg/skills update`                       |
| choose a skill              | `npx @arnaud-zg/skills install --skill glance-audit` |
| install in one project      | `npx @arnaud-zg/skills install -a cursor -y`         |
| see the installer's version | `npx @arnaud-zg/skills --version`                    |
| see what is installed       | `npx skills list -g`                                 |
| remove a skill              | `npx skills remove glance-audit -g`                  |

With no option, the install asks nothing. Any option replaces that default and goes to the
[skills CLI](https://github.com/vercel-labs/skills), which does the work. It needs Node 22.20 or
later.

**Telemetry:** the skills CLI sends anonymous usage data, which counts installs on
[skills.sh](https://skills.sh). Set `DO_NOT_TRACK=1` to turn it off. This package sends nothing
itself.

Skills run with your agent's permissions. Read
[what each one does](https://github.com/arnaud-zg/skills/blob/main/plugins/arnaud-zg/README.md)
before you install.

MIT
