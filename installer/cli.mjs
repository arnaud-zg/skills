#!/usr/bin/env node
// The skills CLI (https://github.com/vercel-labs/skills) finds the agents, copies the skills and
// counts the installs. This file only picks its arguments.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { skillsArgs } from "./args.mjs";

const USAGE = `Install Arnaud Zheng's Agent Skills in every coding agent on this machine.

  npx @arnaud-zg/skills install    every skill, every agent found, no question
  npx @arnaud-zg/skills update     update them
  npx @arnaud-zg/skills --version  the version of this installer

Add any option of the skills CLI to choose for yourself:

  npx @arnaud-zg/skills install --skill glance-audit
  npx @arnaud-zg/skills install -a cursor -y          this project only
`;

const argv = process.argv.slice(2);
const args = skillsArgs(argv);

if (args) {
  const cli = fileURLToPath(import.meta.resolve("skills/bin/cli.mjs"));
  const { status } = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" });
  process.exitCode = status ?? 1;
} else if (["-v", "--version"].includes(argv[0])) {
  const manifest = readFileSync(new URL("package.json", import.meta.url), "utf8");
  console.info(JSON.parse(manifest).version);
} else {
  const asked = argv.length === 0 || ["-h", "--help", "help"].includes(argv[0]);
  if (!asked) console.error(`Unknown command: ${argv[0]}\n`);
  (asked ? process.stdout : process.stderr).write(USAGE);
  process.exitCode = asked ? 0 : 1;
}
