# Changesets

Each PR that should release a plugin adds a changeset here with `pnpm changeset`, and
`changeset version` consumes them all in the release PR that `pnpm release` (shiplane) opens. A
plugin with no changeset is not released. Plugins are private packages: changesets versions them and
writes their changelogs, and never publishes them to npm.
