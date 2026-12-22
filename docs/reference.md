# 📖 Reference

[📚 Docs home](README.md) › Writing plugins › [🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) ·
**📖 Reference** · [💡 Explanation](explanation.md)

**Plugin manifests for each agent, layout and CLI.**

Field-by-field. Verified against Claude Code `2.1.263` manifest schemas and `claude plugin --help`.
Re-check after a major CLI upgrade.

## Repository layout

```
skills/
├── .claude-plugin/
│   └── marketplace.json          # the catalogue for Claude Code and Copilot CLI
├── .agents/plugins/
│   └── marketplace.json          # the catalogue for Codex
├── .cursor-plugin/
│   └── marketplace.json          # the catalogue for Cursor
├── AGENTS.md                     # contributor rules for agents other than Claude Code
├── plugins/                      # plugins hosted here (one folder each)
│   └── <plugin>/
│       ├── .claude-plugin/
│       │   └── plugin.json       # the manifest for Claude Code and Copilot CLI
│       ├── .codex-plugin/
│       │   └── plugin.json       # the manifest for Codex
│       ├── .cursor-plugin/
│       │   └── plugin.json       # the manifest for Cursor
│       ├── shiplane.unit.yml     # module: agent-plugin, so shiplane versions and tags it
│       ├── skills/<skill>/SKILL.md
│       ├── agents/<agent>.md
│       ├── commands/<command>.md
│       ├── hooks/hooks.json
│       └── .mcp.json
├── installer/                    # npm package behind `npx @arnaud-zg/skills install`
├── templates/plugin-template/    # not listed in the catalogue; copy to start
├── docs/                         # this documentation
├── scripts/                      # lint-context.mjs: the context-budget check, on every skill page
├── shiplane.config.ts            # how plugins release: tag format, versioning, module
└── …                             # tooling, all from @arnaud-zg/configs
```

The repository is the marketplace: skills and plugins are read from git, never from npm. Only the
small `installer/` package is published there. Its tooling (Prettier, ESLint, TypeScript, remark,
commitlint, Lefthook) comes from the [`@arnaud-zg/configs`](https://github.com/arnaud-zg/configs)
package.

## Manifests

Field-by-field tables for `marketplace.json` and `plugin.json`, for each agent, live in
[manifests.md](manifests.md).

## Component discovery

You normally write none of these keys: the directories are found by name. The manifest keys exist
only to point somewhere non-standard, and **their override semantics differ**:

- Skills: at `skills/<name>/SKILL.md`, key `skills`. When the key is set, loaded **in addition** to
  `skills/`
- Subagents: at `agents/*.md`, key `agents`. When the key is set, `agents/` is **no longer**
  auto-loaded
- Commands: at `commands/*.md` (legacy), key `commands`. When the key is set, `commands/` is **no
  longer** auto-loaded
- Hooks: at `hooks/hooks.json`, key `hooks`. If set, loaded **in addition** to `hooks/hooks.json`
- MCP servers: at `.mcp.json`, key `mcpServers`. When the key is set, loaded **in addition** to
  `.mcp.json`
- Output styles: at `output-styles/`, key `outputStyles`. When the key is set, `output-styles/` is
  **no longer** auto-loaded
- LSP servers: manifest key `lspServers`. If set, declaration only

`skills` accepts `"."` or `"./"` to mean the plugin root itself. That is how a plugin can be a
single skill with `SKILL.md` at its top level.

`${CLAUDE_PLUGIN_ROOT}` expands to the installed plugin directory. Use it in every hook command and
script path, never a relative or hard-coded path, and quote it, since the path can hold spaces:

```json
"command": "\"${CLAUDE_PLUGIN_ROOT}/hooks-handlers/x.sh\""
```

`claude plugin validate --strict` fails on an unquoted one.

## `SKILL.md` frontmatter

```markdown
---
name: skill-name
description: When Claude should use this, in the words a user would type.
---
```

- `name`: Required. Becomes `/<plugin>:<name>` for user-invoked skills.
- `description`: Required. The trigger. Always resident in context. The body is not.
- `argument-hint`: Makes it a slash command, shown in `/help`, e.g. `<file> [--fix]`
- `allowed-tools`: Restricts tools while the skill runs, e.g. `[Read, Glob, Grep]`
- `version`: Optional

Model-invoked and user-invoked are the same file format. Adding `argument-hint` / `allowed-tools` is
what surfaces it as a slash command.

## CLI

- `claude plugin marketplace add <source>`: Add a marketplace: `owner/repo`, a URL, or a local path
- `claude plugin marketplace list`: List configured marketplaces
- `claude plugin marketplace update [name]`: Pull latest. All marketplaces if no name
- `claude plugin marketplace remove <name>`: Remove a marketplace
- `claude plugin install <plugin>[@market]`: Install
- `claude plugin list`: List installed plugins
- `claude plugin details <name>`: Component inventory and projected token cost
- `claude plugin enable` / `disable`: Toggle without uninstalling
- `claude plugin update <name>`: Update (applies on restart)
- `claude plugin uninstall <name>`: Remove
- `claude plugin prune`: Remove auto-installed dependencies nothing needs
- `claude plugin validate <path> [--strict]`: Validate a plugin or marketplace. `--strict` fails on
  warnings. On a marketplace it never opens the plugins: `pnpm lint:plugins` validates each one too
- `claude plugin init <name> [--with …]`: Scaffold into `~/.claude/skills/<name>/`. Components:
  `skills agents hooks mcp lsp output-style channel`
- `claude plugin tag [path]`: Create `<name>--v<version>` git tag, checking manifests agree
- `claude plugin eval [target]`: Run eval cases against a plugin

In-session equivalents: `/plugin` for the browser, `/reload-plugins` to pick up local edits without
restarting.

## On disk

- `~/.claude/plugins/known_marketplaces.json`: Registered marketplaces and their cache paths
- `~/.claude/plugins/marketplaces/<name>/`: Cloned marketplace repository
- `~/.claude/skills/<name>/`: Unpackaged local plugins, loaded as `<name>@skills-dir`

Installed plugin directories are recorded per-install. `claude plugin list` and
`claude plugin details <name>` report the resolved paths.

## Example

[`settings.json`](../plugins/arnaud-zg/examples/install/settings.json): settings that register this
marketplace and turn the plugin on.
[`examples.integration.test.ts`](../plugins/arnaud-zg/examples/examples.integration.test.ts) checks
it.
