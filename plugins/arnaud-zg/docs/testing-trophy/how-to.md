# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [🏆 testing-trophy](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**3 verbs, one check.**

- [Choose the testing trophy for a project](#choose-the-testing-trophy-for-a-project)
- [Plan the tests for a package](#plan-the-tests-for-a-package)
- [Plan from a user story](#plan-from-a-user-story)
- [Write a failing test for a bug](#write-a-failing-test-for-a-bug)
- [Fix an inverted trophy](#fix-an-inverted-trophy)

## Choose the testing trophy for a project

Say it in the project's `CLAUDE.md`, so every session uses it without being told:

```md
Tests: we follow the testing trophy, use `testing-trophy`.
```

## Plan the tests for a package

Ask _plan the tests for `<package>`_. You get a table: behaviour, layer, file, real or mocked.

## Plan from a user story

Paste the story or its acceptance criteria and ask _plan the tests_. Each criterion becomes a given
/ when / then scenario. It is placed on a layer: most land in integration, one or two in end to end.

## Write a failing test for a bug

Ask _write a failing test for this bug_. It lands at the lowest layer that reproduces it. The fix
goes in its own change.

## Fix an inverted trophy

Move what the unit tests prove into integration tests that use the real modules, then run the check
again.

## Example

[`examples/testing-trophy/suite/`](../../examples/testing-trophy/suite/src/limit.mjs): a suite that
holds. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs the check
on it.
