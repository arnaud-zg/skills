import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

// The script as a person runs it, in real git repos made in a temporary folder.

const PREFLIGHT = path.join(import.meta.dirname, "preflight.mjs");

let repo: string;
beforeEach(() => {
  repo = mkdtempSync(path.join(os.tmpdir(), "article-preflight-"));
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

function git(...args: string[]) {
  const identity = ["-c", "user.name=Test", "-c", "user.email=test@example.com"];
  const { status, stderr } = spawnSync("git", [...identity, ...args], {
    cwd: repo,
    encoding: "utf8",
  });
  if (status !== 0) throw new Error(stderr);
}

function repoWith(...files: string[]) {
  git("init", "-q", "-b", "drafts");
  for (const name of files) {
    mkdirSync(path.dirname(path.join(repo, name)), { recursive: true });
    writeFileSync(path.join(repo, name), "text\n");
  }
  git("add", ".");
  git("-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "commit", "-qm", "start");
}

function preflight(folder = repo) {
  const { status, stdout } = spawnSync(process.execPath, [PREFLIGHT, folder], { encoding: "utf8" });
  return { status, stdout };
}

test("given a clean articles repo, then every check is ready and it names the rules and lessons to read", () => {
  repoWith("README.md", "docs/articles/LESSONS.md");
  const { status, stdout } = preflight();
  expect(status).toBe(0);
  expect(stdout).toMatch(/^ready +branch: drafts$/m);
  expect(stdout).toMatch(/^ready +rules to read: README\.md$/m);
  expect(stdout).toMatch(/^ready +lessons to read: docs\/articles\/LESSONS\.md$/m);
  expect(stdout).not.toContain("missing");
});

test("given no articles folder and a file not committed, then both are missing, each with its fix", () => {
  repoWith("README.md");
  writeFileSync(path.join(repo, "draft.md"), "text\n");
  const { status, stdout } = preflight();
  expect(status).toBe(1);
  expect(stdout).toMatch(/^missing +clean tree: 1 changed → /m);
  expect(stdout).toMatch(/^missing +articles folder: none → offer to create it/m);
});

test("given no rules and no lessons, then they are notes and nothing is missing", () => {
  repoWith("articles/one.md");
  const { status, stdout } = preflight();
  expect(status).toBe(0);
  expect(stdout).toMatch(/^note +rules to read: /m);
  expect(stdout).toMatch(/^note +lessons to read: none yet$/m);
});

test("given a folder outside any repo, then the repo is missing", () => {
  const { status, stdout } = preflight();
  expect(status).toBe(1);
  expect(stdout).toMatch(/^missing +git repo: /m);
});

test("given a folder that does not exist, then it exits 2", () => {
  expect(preflight(path.join(repo, "nowhere")).status).toBe(2);
});
