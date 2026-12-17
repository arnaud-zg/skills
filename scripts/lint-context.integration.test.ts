import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = join(import.meta.dirname, "lint-context.mjs");
const config = join(
  import.meta.dirname,
  "../plugins/arnaud-zg/skills/hexagonal-skill-builder/context-budget.config.json",
);
const long = "One more sentence for the agent to load.\n".repeat(300);

let root: string;
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const lint = () => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script], {
    cwd: root,
    encoding: "utf8",
  });
  return { status, output: stdout + stderr };
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "lint-context-"));
  write("demo/SKILL.md", "# Demo\n\nRead [the ports](ports/PORTS.md).\n");
  write("demo/ports/PORTS.md", "# Ports\n\nBind [the adapter](../adapters/source.file.md).\n");
  cpSync(config, join(root, "demo/context-budget.config.json"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("the context budget of a skill", () => {
  it("given pages within budget, then it passes and counts each one", () => {
    write("demo/adapters/source.file.md", "# Source\n");
    const { status, output } = lint();
    expect(output).toContain("2 measured, 0 over budget");
    expect(status).toBe(0);
  });

  it("given an adapter over budget that SKILL.md does not link, then it fails and names it", () => {
    write("demo/adapters/source.file.md", long);
    const { status, output } = lint();
    expect(output).toContain("demo/adapters/source.file.md");
    expect(status).toBe(1);
  });

  it("given a long fixture under scripts/, then it is not counted as a page", () => {
    write("demo/scripts/fixtures/long.md", long);
    expect(lint().status).toBe(0);
  });
});
