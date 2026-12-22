# 💡 Explanation: one plugin, many agents

[📚 Docs home](README.md) › Writing plugins › [💡 Explanation](explanation.md) › **Agents**

Claude Code, Codex, Cursor and Copilot CLI all read the same `SKILL.md` format, but each looks for
its own manifest. So the skills live once, under `plugins/<name>/skills/`, and each agent gets a
small manifest beside them: `.claude-plugin/` (also read by Copilot CLI), `.codex-plugin/` and
`.cursor-plugin/`. Copying the skills into one folder per agent would make three copies drift apart.
Three manifests can drift too, but they are small, a test compares them, and the release writes the
version into all of them.

**One command covers every agent.** `npx @arnaud-zg/skills install` runs the skills CLI. The CLI
finds the agents on the machine, reads the Claude catalogue and puts each skill folder where they
look. The package, in `installer/`, holds only the name and the defaults. Finding agents, linking,
updating and counting installs on skills.sh stay the skills CLI's work, so a new agent needs no
change here. A new skill needs no npm release, because the command installs what `main` holds.

The plugins stay for what the command does not give: a version to pin and updates by the agent
itself.

**A native Gemini extension was left out on purpose.** Gemini finds updates by the repository's
latest GitHub release, and here, with several plugins released on their own, that is whichever
shipped last.

The rules are tested, not trusted:

- `manifests.unit.test.ts` compares the manifests.
- `agents.integration.test.ts` follows each catalogue to the skills.
- `pnpm test:e2e` installs them through the real skills CLI, and through the packed installer.

The fields are in [manifests.md](manifests.md#other-agents), the tag format in [tags.md](tags.md).
