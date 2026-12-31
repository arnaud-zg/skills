# 🚢 How to release a Claude Code plugin version

[📚 Docs home](README.md) › Writing plugins › [🛠️ How-to](how-to.md) › **Release**

One command releases every plugin, and you never edit a version, a changelog or a tag by hand.

```sh
pnpm release    # opens and merges the release PR, then tags and creates the GitHub releases
```

`pnpm release` runs
[shiplane](https://github.com/arnaud-zg/packages/blob/main/packages/shiplane/README.md), configured
in `shiplane.config.ts`. Each plugin has its own version, changelog (`plugins/<name>/CHANGELOG.md`)
and `<name>--v<version>` tag.

## 1. Add a changeset

A pull request that should release a plugin carries a changeset. Its text is the changelog line
users read, linked to the PR and its author.

```sh
pnpm changeset    # or: pnpm changeset add --minor @arnaud-zg/plugin-<name> -m "What users can now do."
```

Match the bump to the PR title: `feat` is a minor, `fix` a patch, and a title marked `!` a major (a
minor below 1.0). A plugin with no changeset is not released, and a PR that releases nothing needs
none. `changeset version` consumes every changeset in the release PR.

A new plugin needs no changeset. It starts at `0.1.0` from the template, with a `CHANGELOG.md`
holding that version's notes. `marketplace.unit.test.ts` fails on a plugin with no section for its
version. Once it merges, `pnpm release` tags it.

## 2. Release

Run `pnpm release` from an up-to-date `main` with a clean working tree. It refuses anything else. It
reads where things stand first, so each run picks up where the last one stopped:

| Where things stand            | What `pnpm release` does                                                           |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| changesets pending, no PR     | shows each plugin's next version, asks which to release, then opens the release PR |
| a release PR is open          | merges it with no review, once GitHub allows it (`autoRelease` in the config)      |
| merged or new, not tagged yet | tags each plugin `<name>--v<version>` and creates its GitHub release               |
| nothing pending               | says so and stops                                                                  |

To hold a plugin back, untick it at that first question: its changesets wait for the next release.

The release PR branches off `main`, because `main` is protected. It holds each plugin's new version,
in `package.json` and every agent manifest, and its changelog. The maturity badges are not part of
it: `pnpm maturity-score:pr` [refreshes them](test-and-document.md#score-the-skills) in a pull
request of their own.

Once it merges, shiplane:

1. tags each version on the commit that brought it;
2. pushes the tags;
3. creates each GitHub release, with the plugin's changelog section as its notes.

A failed step undoes what it ran and says so: fix what stopped it and run `pnpm release` again. To
see where each plugin stands without changing anything, run `pnpm shiplane status`.

Run `pnpm lint:plugins` before `pnpm release`, which merges its own PR. shiplane tags with git, so
nothing else validates the plugin at release time.

Leave `version` out of the plugin's marketplace entry. Claude Code reads `plugin.json` first, so a
version there is ignored at install time and can only go stale. `marketplace.unit.test.ts` fails if
one appears.

The tag format, and how each agent pins a release, are in [tags.md](tags.md).

## What a plugin release actually ships

Nothing is uploaded anywhere, because the marketplace _is_ this git repository. But merging a plugin
change to `main` does not ship it. Claude Code decides whether an installed plugin has an update by
comparing versions, and it reads the version from `plugin.json` first. Until that string changes,
`claude plugin update` reports the plugin as already at the latest version, however many commits
land.

The release PR is what ships a plugin: merging it changes the version in `plugin.json`. Users then
get the new code with `claude plugin update <name>`, or on their next auto-update if they turned it
on for this marketplace. It is off by default for marketplaces not run by Anthropic. Updates apply
on restart or `/reload-plugins`.

Two consequences:

- A plugin change merged to `main` waits for the next release PR, so several can ship together.
- Someone who installs the plugin in that window gets the new code under the old version number.
  Keep the window short.

Catalogue edits in `marketplace.json` (descriptions, categories) carry no version and reach users on
their next `claude plugin marketplace update`.

The tag does a narrower job: it makes the plugin resolvable by a dependency range like
`ts-base@^1.2.0`, and gives a `git-subdir` entry something to pin.

## The installer goes to npm

`installer/` is the one package on npm, `@arnaud-zg/skills`. It releases like a plugin: a change to
its files carries a changeset for `@arnaud-zg/skills`, and `pnpm release` does the rest. A new or
changed skill never needs it, because the command installs what `main` holds.

Two things differ:

- shiplane asks where to publish from. **GitHub Actions** runs `.github/workflows/ship.yml` and
  needs no npm sign-in. **This machine** needs `npm login` first, and npm may ask for your 2FA code.
- Allow a minute or two after it publishes: until npm has processed the version, `npx` cannot find
  it.

GitHub Actions can publish once npm trusts the workflow. Set it once, in the settings of
`@arnaud-zg/skills` on npmjs.com, under Trusted publishing: repository `arnaud-zg/skills`, workflow
`ship.yml`, no environment.

## Try a branch before the merge

Neither way changes what users get.

| To try        | Do                                                                                |
| ------------- | --------------------------------------------------------------------------------- |
| the installer | run `pnpm shiplane try` on the branch, then `npx @arnaud-zg/skills@<tag> install` |
| a plugin      | push the branch, then `/plugin marketplace add arnaud-zg/skills#<branch>`         |

A try needs a pending changeset for the installer. shiplane prints the `<tag>`, made from the
branch's name. It tries the installer only: the skills it installs still come from `main`.

## Why plugins carry a package.json

A plugin's real manifest is `.claude-plugin/plugin.json`. The `package.json` beside it is private,
never published, and exists only so changesets see the plugin as a workspace package and version it.
Shiplane's `agentPlugin()` then copies the version into every agent manifest in the same release PR,
so nothing is kept in step by hand.
