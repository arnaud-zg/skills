#!/usr/bin/env node
// Runs `claude plugin validate --strict` on the marketplace, then on every plugin and on the plugin
// template. Validating the marketplace alone reads marketplace.json and never opens a plugin, so a
// SKILL.md with broken YAML passes there, loads with no name or description, and makes claude.ai
// refuse the plugin.
// Usage: pnpm lint:plugins
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const plugins = readdirSync("plugins", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => `plugins/${entry.name}`);

// CI has no `claude` on its PATH; npx fetches it there.
const installed = spawnSync("claude", ["--version"], { stdio: "ignore" }).status === 0;
const [command, ...prefix] = installed ? ["claude"] : ["npx", "--yes", "@anthropic-ai/claude-code"];

const failed = [".", ...plugins, "templates/plugin-template"].filter((target) => {
  console.info(`\n▶ plugin validate: ${target}`);
  const args = [...prefix, "plugin", "validate", target, "--strict"];
  return spawnSync(command, args, { stdio: "inherit" }).status !== 0;
});

if (failed.length) {
  console.error(`
✗ Plugin validation failed in: ${failed.join(", ")}.

"YAML frontmatter failed to parse" is most often a colon inside an unquoted description. Start the
description with \`description: >-\` and indent its text on the next lines.`);
  process.exit(1);
}
