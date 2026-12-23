import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const run = (...args: string[]) =>
  spawnSync(process.execPath, [path.join(import.meta.dirname, "cli.mjs"), ...args], {
    encoding: "utf8",
  });

describe("the installer's command line", () => {
  test.each(["--version", "-v"])("given %s, then it prints the installed version alone", (flag) => {
    const { version } = JSON.parse(
      readFileSync(path.join(import.meta.dirname, "package.json"), "utf8"),
    ) as { version: string };
    const { status, stdout } = run(flag);
    expect(stdout).toBe(`${version}\n`);
    expect(status).toBe(0);
  });

  test("given an unknown command, then it fails, names the command and shows the usage", () => {
    const { status, stderr } = run("instal");
    expect(status).toBe(1);
    expect(stderr).toContain("Unknown command: instal\n");
    expect(stderr).toContain("npx @arnaud-zg/skills install");
  });
});
