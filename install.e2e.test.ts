import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, test } from "vitest";

// The real skills CLI, run the way a user runs it, into a throwaway project and HOME. It downloads
// the CLI, so it runs only when asked: `pnpm test:e2e`.

const root = import.meta.dirname;
const skillsOnDisk = readdirSync(path.join(root, "plugins/arnaud-zg/skills")).sort();
let temp = "";

afterEach(() => {
  if (temp) rmSync(temp, { recursive: true, force: true });
});

describe.skipIf(!process.env.E2E)("installing with the skills CLI", () => {
  test("given this repository, when every skill is added for Codex and Cursor, then exactly the shipped skills land", () => {
    temp = mkdtempSync(path.join(tmpdir(), "skills-e2e-"));
    const { status, stdout, stderr } = spawnSync(
      "pnpm",
      ["dlx", "skills", "add", root, "--agent", "codex", "cursor", "--skill", "*", "-y"],
      { cwd: temp, env: { ...process.env, HOME: temp, DISABLE_TELEMETRY: "1" }, encoding: "utf8" },
    );
    expect(status, stdout + stderr).toBe(0);

    const installed = path.join(temp, ".agents/skills");
    const found = readdirSync(installed)
      .filter((name) => existsSync(path.join(installed, name, "SKILL.md")))
      .sort();
    expect(found).toEqual(skillsOnDisk);
  }, 120_000);
});

// The installer as npm would serve it: packed, then run by `npx` from an empty folder. It installs
// what GitHub's main holds, so it checks one long-lived skill and not this branch's list.
describe.skipIf(!process.env.E2E)("installing with npx @arnaud-zg/skills", () => {
  test("given Claude Code and Cursor on the machine, when it installs then updates, then both agents hold the skills and the project stays untouched", () => {
    temp = mkdtempSync(path.join(tmpdir(), "installer-e2e-"));
    const home = path.join(temp, "home");
    const project = path.join(temp, "project");
    for (const dir of [".claude", ".cursor"]) mkdirSync(path.join(home, dir), { recursive: true });
    mkdirSync(project);

    const pack = spawnSync("pnpm", ["pack", "--pack-destination", temp], {
      cwd: path.join(root, "installer"),
      encoding: "utf8",
    });
    expect(pack.status, pack.stdout + pack.stderr).toBe(0);
    const tarball = readdirSync(temp).find((name) => name.endsWith(".tgz")) ?? "";

    for (const command of ["install", "update"]) {
      const { status, stdout, stderr } = spawnSync(
        "npx",
        ["-y", `--package=${path.join(temp, tarball)}`, "arnaud-zg-skills", command],
        {
          cwd: project,
          // Telemetry off: a test is not an install.
          env: { ...process.env, HOME: home, DISABLE_TELEMETRY: "1" },
          encoding: "utf8",
        },
      );
      expect(status, stdout + stderr).toBe(0);
    }

    for (const dir of [".claude/skills", ".agents/skills"])
      expect(existsSync(path.join(home, dir, "glance-audit/SKILL.md")), dir).toBe(true);
    expect(readdirSync(project)).toEqual([]);
  }, 120_000);
});
