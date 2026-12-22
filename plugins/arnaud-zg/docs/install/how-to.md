# 🛠️ How-to guides

[arnaud-zg](../../README.md) › **Install**

**Install the arnaud-zg skills in every agent you use, or choose exactly where they go.**

- [Install everything, everywhere](#install-everything-everywhere)
- [Install as a plugin](#install-as-a-plugin)
- [Why are the skills called `/arnaud-zg:<skill>`?](#why-are-the-skills-called-arnaud-zg)

## Install everything, everywhere

```sh
npx @arnaud-zg/skills install
```

It finds your agents and installs every skill in them, for all your projects, with no question. It
needs Node 22.20 or later. Keep the `@`: without it, npm looks for a GitHub repository instead.

Any option replaces that default, and goes to the
[skills CLI](https://github.com/vercel-labs/skills), which does the work:

| To…                    | Run                                                  |
| ---------------------- | ---------------------------------------------------- |
| choose a skill         | `npx @arnaud-zg/skills install --skill glance-audit` |
| install in one project | `npx @arnaud-zg/skills install -a cursor -y`         |
| update these skills    | `npx @arnaud-zg/skills update`                       |
| remove a skill         | `npx skills remove glance-audit -g`                  |

The skills CLI sends anonymous usage data, which counts installs on [skills.sh](https://skills.sh).
Set `DO_NOT_TRACK=1` to turn it off.

**Without this repository's installer**, one skill at a time, with the skills CLI:

```sh
npx skills add arnaud-zg/skills --skill <skill>
```

or pinned, through the release's tag:

```sh
npx skills add https://github.com/arnaud-zg/skills/tree/arnaud-zg--v0.7.0 --skill <skill>
```

## Install as a plugin

A plugin has a version to pin and can update itself. Use the plugin or the command above, not both,
or each skill shows up twice.

**Claude Code**, in one step (Claude Code 2.1.275 or later). This installs every skill:

```sh
/plugin install arnaud-zg --marketplace arnaud-zg/skills
```

or in two, pinned to the version you reviewed:

```sh
/plugin marketplace add arnaud-zg/skills#arnaud-zg--v0.7.0
/plugin install arnaud-zg@arnaud-zg-skills
```

**Codex, Copilot CLI and Cursor** read their own manifests beside the same skills:

| Agent       | Install                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Codex       | `codex plugin marketplace add arnaud-zg/skills`, then install `arnaud-zg` from `/plugins`. Pin with `--ref arnaud-zg--v0.7.0` |
| Copilot CLI | `copilot plugin marketplace add arnaud-zg/skills`, then `copilot plugin install arnaud-zg@arnaud-zg-skills`                   |
| Cursor      | add `arnaud-zg/skills` as a plugin marketplace in Cursor's settings                                                           |

**A whole Claude Code team**, from the project's `.claude/settings.json`. Everyone who trusts the
folder gets the marketplace, and the plugin turns on at their next session:

[`settings.json`](../../examples/install/settings.json) is the whole file. A test checks that it
names this marketplace and pins a release tag.

## Why are the skills called `/arnaud-zg:<skill>`?

Claude Code names a plugin's skills `<plugin>:<skill>`. Other agents may call them by `<skill>`
alone. The plugin is `arnaud-zg`, which holds every skill from this marketplace. Installed with
`npx`, a skill is `/<skill>`.
