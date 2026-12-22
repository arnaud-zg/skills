# arnaud-zg/skills

Agent Skills marketplace for Claude Code, Codex, Cursor and Copilot CLI (`.claude-plugin/`,
`.agents/plugins/` and `.cursor-plugin/` catalogues, plugins under `plugins/`). Each plugin carries
one manifest per agent; keep them in step ([manifests](./docs/manifests.md#other-agents)).
[AGENTS.md](./AGENTS.md) holds the same rules for other agents. Only `installer/`
(`npx @arnaud-zg/skills`) goes to npm. Tooling comes from `@arnaud-zg/configs`. Full docs:
[README.md](./README.md) and [docs/](./docs/) (Diataxis: tutorial, how-to, reference, explanation).

## Plugins and skills

To add or change a plugin or skill, follow [docs/how-to.md](./docs/how-to.md). Draft in
`~/.claude/skills/<name>/`, evaluate, then move it into `plugins/`. Document each plugin in its own
`docs/` with the four Diataxis pages ([how](./docs/test-and-document.md#document-a-plugin)).

## Subagents and handoffs

Load the `agent-context-budget` skill before launching any subagent, workflow or background lane,
and whenever a handoff or result would be more than a short summary. Every brief carries a return
cap, long output goes to a file returned by path, and mechanical lanes use a cheaper model tier.

## Releasing

See [docs/release.md](./docs/release.md). `main` is protected by a Lefthook hook, so the version
bump goes through the release PR that `pnpm release` (shiplane) opens; after the merge, it tags.
Don't bump, commit or tag directly on `main`. Versions come from changesets
(`changesetsVersioning()`): a PR that should release a plugin carries one from `pnpm changeset` (or
`pnpm changeset add --patch|--minor|--major <package> -m "<what changed>"`), its bump matching the
PR title (`feat` minor, `fix` patch, `!` major, minor below 1.0). No changeset, nothing released; a
PR that releases nothing needs none.

## Before committing

Run
`pnpm typecheck && pnpm lint && pnpm lint:md && pnpm lint:context && pnpm lint:docs && pnpm format:check && pnpm test`
and `pnpm lint:plugins`. All must pass.
