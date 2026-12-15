# 📖 Reference: what claude.ai refuses that Claude Code accepts

[📚 Docs home](README.md) › Writing plugins › [📖 Reference](reference.md) › **claude.ai**

Claude Code and claude.ai install the same plugin, and claude.ai is stricter.
`claude plugin validate` passes on all of these, so `marketplace.unit.test.ts` checks them
(`pnpm test`, and on each commit that touches a plugin):

- A second `.claude-plugin/plugin.json` anywhere below the plugin root, even in an example. The
  whole plugin fails to sync.
- A `bin/` directory. The plugin is not installed.
- A plugin name that is not kebab-case, or is longer than 64 characters.
- `<` or `>` in a skill's `description`. The skill can be dropped without an error.

When a sync still fails, the dialog hides the reason. Open the browser's network tab, add the
marketplace again, and read `sync_errors` in the last `account-get` response.
