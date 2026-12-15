# 🛠️ How-to guides

[📚 Docs home](README.md) › Writing plugins › [🚀 Tutorial](tutorial.md) · **🛠️ How-to** ·
[📖 Reference](reference.md) · [💡 Explanation](explanation.md)

**Add, document, test and release a plugin for every agent.** New here? Start with the
[Tutorial](tutorial.md).

- [Add a plugin](#add-a-plugin)
- [Add a skill to an existing plugin](#add-a-skill-to-an-existing-plugin)
- [Add a subagent](#add-a-subagent)
- [Add hooks](#add-hooks)
- [Add an MCP server](#add-an-mcp-server)
- [Make a plugin depend on a base](#make-a-plugin-depend-on-a-base)
- [Test, evaluate and document](#test-evaluate-and-document)
- [Release a version](#release-a-version)
- [Rename a plugin](#rename-a-plugin)
- [Remove a plugin](#remove-a-plugin)
- [Review a plugin before installing one you did not write](#review-a-plugin-before-installing-one-you-did-not-write)

## Add a plugin

```sh
cp -R templates/plugin-template plugins/<name>
```

1. Set `name` in `plugins/<name>/.claude-plugin/plugin.json` to match the directory, and set the
   same `name`, `description` and `keywords` in `.codex-plugin/plugin.json` and
   `.cursor-plugin/plugin.json`. No `--` in the name: it would make the release tag ambiguous.
2. Set `name` in `plugins/<name>/package.json` to `@arnaud-zg/plugin-<name>`. That file is private
   and never published. It exists so changesets can version the plugin. See
   [why](release.md#why-plugins-carry-a-packagejson). Keep `shiplane.unit.yml` as it is: it is what
   makes shiplane tag and release the plugin.
3. Delete the component directories the plugin does not use.
4. Delete the two `metadata: internal: true` lines from each copied `SKILL.md`. They keep the
   template out of `npx skills add` listings, and would hide your skill the same way.
5. Add an entry to `.claude-plugin/marketplace.json` with `"source": "./plugins/<name>"` and no
   `version`: `plugin.json` carries it. Add the same plugin to `.agents/plugins/marketplace.json`
   (Codex, `"source": { "source": "local", "path": "./plugins/<name>" }`) and to
   `.cursor-plugin/marketplace.json` (Cursor, `"source": "<name>"`).
6. Set the heading of `plugins/<name>/CHANGELOG.md` to the package name. Say what the plugin does
   under `## 0.1.0`. That is its first release's notes. Once this PR merges, `pnpm release` tags it.
7. `pnpm lint:plugins`
8. Run `pnpm test`. `marketplace.unit.test.ts` fails in these cases:
   - The package name, the manifest name and the directory disagree.
   - The versions drift apart.
   - `shiplane.unit.yml` is missing.
   - The catalogue entry carries a version, or its `source` is not `./plugins/<name>`.
   - The plugin is missing from the catalogue.
   - Its changelog has no section for its version.

   `manifests.unit.test.ts` and `agents.integration.test.ts` fail when an agent manifest disagrees
   with the Claude one, or does not reach the skills. `pnpm test:e2e` installs every skill through
   the real skills CLI.

## Add a skill to an existing plugin

```sh
mkdir -p plugins/<plugin>/skills/<skill>
```

Write `SKILL.md` with `name` and `description` frontmatter. Nothing to register: `skills/` is
scanned by name.

Make it a slash command instead of a model-invoked skill by adding `argument-hint` and
`allowed-tools`:

```markdown
---
name: audit-deps
description: Audit dependencies for known advisories and unpinned ranges.
argument-hint: "[package-name]"
allowed-tools: [Read, Glob, Grep, Bash]
---
```

It becomes `/<plugin>:audit-deps`.

Keep `SKILL.md` short. Put long material in sibling files and reference them from the body:

```
skills/audit-deps/
├── SKILL.md              # loaded whenever the skill fires
├── advisory-format.md    # loaded only if SKILL.md tells Claude to read it
└── scripts/scan.sh
```

## Add a subagent

`plugins/<plugin>/agents/<name>.md`, frontmatter `name`, `description`, `tools`. The `description`
tells Claude when to delegate. Auto-discovered.

## Add hooks

`plugins/<plugin>/hooks/hooks.json`, same shape as the `hooks` block in `settings.json`. Reference
handler scripts through `${CLAUDE_PLUGIN_ROOT}`, which expands to the installed plugin directory:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks-handlers/guard.sh\"" }
        ]
      }
    ]
  }
}
```

Keep the escaped quotes: the expanded path can contain spaces, and `claude plugin validate --strict`
fails on an unquoted `${CLAUDE_PLUGIN_ROOT}`.

Hooks run on the installing machine, on every matching tool call: keep them fast, and exit non-zero
only to block.

## Add an MCP server

`plugins/<plugin>/.mcp.json`, keyed under `mcpServers`. Auto-discovered.

```json
{
  "mcpServers": {
    "my-api": { "type": "http", "url": "https://api.example.com/mcp" }
  }
}
```

## Make a plugin depend on a base

In the dependent plugin's `plugin.json`:

```jsonc
{
  "name": "react-tools",
  "dependencies": ["ts-base"],
}
```

A bare name resolves inside this marketplace. Installing `react-tools` auto-installs `ts-base` and
enables it. To depend on a plugin from another marketplace, use `name@marketplace` **and** allow
that marketplace at the root:

```jsonc
// .claude-plugin/marketplace.json
{
  "allowCrossMarketplaceDependenciesOn": ["claude-plugins-official"],
}
```

To constrain the version, append a range: `"ts-base@^1.2.0"`. It resolves against the dependency's
git tags, so the dependency must be tagged (see below).

Changesets does not see these ranges, because they live in `plugin.json`, not `package.json`. So a
major bump of `ts-base` neither updates nor warns the plugins that depend on `^1.x`. Update their
ranges by hand in the same release.

## Test, evaluate and document

See [test-and-document.md](test-and-document.md).

## Release a version

See [Release a version](release.md).

## Rename a plugin

Renaming breaks every existing install, so record it in the marketplace's append-only `renames` map:

```jsonc
{
  "renames": { "old-name": "new-name" },
}
```

The loader follows this when a plugin is not found and migrates user settings to the new name. Map
to `null` instead of a name when a plugin is removed for good.

## Remove a plugin

Delete the directory and its marketplace entry, and add `"<name>": null` to `renames`. To uninstall
it from existing installs too, set `forceRemoveDeletedPlugins: true` at the marketplace root.

## Review a plugin before installing one you did not write

Plugins execute code on your machine through hooks and MCP servers, and there is no sandbox. Before
installing:

- Read `hooks/hooks.json` and every script it points at.
- Read `.mcp.json`: check where a remote server sends data, and what a local one runs.
- Check `dependencies` for plugins from marketplaces you have not vetted.
- Pin: install from a tag, and read the diff before `claude plugin update`.

## Example

[`plugin.json`](../plugins/arnaud-zg/examples/marketplace/plugin.json): the smallest plugin
manifest. In your plugin it goes at `.claude-plugin/plugin.json`.
[`examples.integration.test.ts`](../plugins/arnaud-zg/examples/examples.integration.test.ts) reads
it.
