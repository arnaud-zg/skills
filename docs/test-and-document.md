# 🛠️ How to test, evaluate and document a Claude Code plugin

[📚 Docs home](README.md) › Writing plugins › [🛠️ How-to](how-to.md) › **Test and document**

## Test locally before pushing

```sh
pnpm lint:plugins                            # marketplace + every plugin
claude plugin marketplace add ./             # from the repo root
claude plugin install <plugin>@arnaud-zg-skills
claude plugin details <plugin>               # inventory + projected token cost
```

Iterating on an installed plugin: `/reload-plugins` picks up changes without restarting the session.

Undo:

```sh
claude plugin uninstall <plugin>
claude plugin marketplace remove arnaud-zg-skills
```

## Draft a skill without packaging it

```sh
claude plugin init <name> --with skills agents hooks mcp
```

This scaffolds `~/.claude/skills/<name>/`, which auto-loads next session as `<name>@skills-dir`,
with no marketplace, no install and no version. Iterate there, then move the directory into
`plugins/` when it is worth publishing.

## Evaluate a skill

```sh
claude plugin eval init --bare <case>   # blank case under the plugin's evals/
claude plugin eval <name>               # scored run
claude plugin details <name>            # inventory + projected token cost
```

A case is a directory under `evals/` inside the plugin. `prompt.md` is the prompt to send, with
`max_turns` and `allowed_tools` in its frontmatter. Each `graders/*.md` is one grading criterion,
with `type: llm` and a `weight` in its frontmatter. Start from the two or three prompts that should
trigger the skill.

By default every case also runs without the plugin. The report shows the score difference, so you
can tell whether the skill changes anything. Results land in `evals/results/<timestamp>/`. Don't
commit them.

Evals run on your machine, as you. Only evaluate plugins you trust.

## Score the skills

```sh
pnpm maturity-score         # plays a round, writes .maturity-score/
pnpm maturity-score setup   # the same, and prints the README row of each skill
pnpm maturity-score:pr      # plays a round and opens its own pull request
```

It says where each skill stands, and the one thing to do next. A skill stands on the highest level
whose quests, and every quest below, are all met:

| Level      | What it must show                                                              |
| ---------- | ------------------------------------------------------------------------------ |
| 📝 Draft   | nothing yet                                                                    |
| 🧱 Solid   | the four rules of `hexagonal-skill-builder`, and files in `examples/<skill>/`  |
| 🧪 Proven  | an eval case whose grader waits for the skill, or for one of its check scripts |
| 🏅 Trusted | out for 3 months, with no `type(<skill>)!:` commit in the last 3               |

The last round is in [the leaderboard](../.maturity-score/README.md), and as a badge per skill in
the main README. A release does not refresh them. Run `pnpm maturity-score:pr` from an up-to-date
`main` with nothing uncommitted and `gh` signed in: it opens a pull request holding
`.maturity-score/` alone, or nothing when the scores did not change.

Change a level in `maturity-score.config.ts`, or what a quest asks in `maturity/skill-quests.ts`. An
eval case counts when it exists: its last result stays on your machine, so the score cannot read it.

## Document a plugin

Every plugin carries a `README.md` and a `docs/` folder with four pages, one per
[Diataxis](https://diataxis.fr/) type. Copy the shape of `plugins/arnaud-zg/`:

```
plugins/<name>/
├── README.md            # its value first (explain-climb), install, a short FAQ, the four pages
└── docs/
    ├── tutorial.md      # learning: one guided first run that always works
    ├── how-to.md        # a task: goal-titled recipes for someone who knows the basics
    ├── reference.md     # looking up: every command, flag, field and exit code, nothing else
    └── explanation.md   # understanding: why it is shaped this way, trade-offs, history
```

1. Write the tutorial first, and run every command in it. It has one path, no choices and no theory.
   A reader who follows it ends with something that works.
2. Title each how-to with the task it solves ("Fail a build when a skill breaks"), not a topic
   ("CI"). Start from the goal, skip what the tutorial taught, link to reference for details.
3. Organise the reference like the thing it describes: by command, by field, by rule. Keep it dry,
   complete and free of advice.
4. Put every "why" in the explanation, and nowhere else. When a how-to needs a reason, link to it.
5. Open each page with one line that says what kind of page it is and who it is for. Link to the
   sibling page a reader probably wanted instead.
6. Keep `README.md` and `docs/` outside the skill folder: the agent loads the skill, people read the
   docs, and neither should pay for the other's text.
7. `pnpm lint:md` checks the Markdown. `pnpm lint:docs` runs this repo's own
   [doc-compass](../plugins/arnaud-zg/docs/doc-compass/README.md) check. It wants every page
   reachable from its index, every link and anchor resolving, a breadcrumb on every page, and no em
   dash.
8. `pnpm lint:context` holds each `SKILL.md` and every page in its folder to the token budget in the
   skill's `context-budget.config.json`, linked from `SKILL.md` or not. Split a page that is over.
   Never raise the limit.
