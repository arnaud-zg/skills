#!/usr/bin/env node
// The checks of the pre-flight that need no judgement: is this folder ready to save an article?
//
// Usage: node preflight.mjs [<folder>]
//
// One line per check: `ready`, `missing` with its fix, or `note` for what may be absent. It reads
// and never changes anything. Exit 0 when nothing is missing, 1 when something is, 2 when the
// folder does not exist. Node only, no dependencies.
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const RULES = ["README.md", "CLAUDE.md", "AGENTS.md", "CONTRIBUTING.md"];
const PLACES = ["articles", "docs/articles", "content/articles"];

const start = resolve(process.argv[2] ?? ".");
if (!existsSync(start) || !statSync(start).isDirectory()) {
  console.error(`✗ ${start} is not a folder`);
  process.exit(2);
}

/** @param {string[]} args */
function git(...args) {
  const { status, stdout } = spawnSync("git", ["-C", start, ...args], { encoding: "utf8" });
  return status === 0 ? stdout.trim() : undefined;
}

let missing = 0;
/** @param {"ready" | "missing" | "note"} state @param {string} check @param {string} detail */
function report(state, check, detail) {
  if (state === "missing") missing++;
  console.info(`${state.padEnd(8)}${check}: ${detail}`);
}

const root = git("rev-parse", "--show-toplevel");
if (root === undefined) {
  report("missing", "git repo", `${start} is not in one → open your articles repo`);
} else {
  report("ready", "git repo", root);

  const changes = git("status", "--porcelain", "--untracked-files=all")
    ?.split("\n")
    .filter(Boolean);
  if (changes?.length) {
    report("missing", "clean tree", `${changes.length} changed → commit or stash first`);
  } else report("ready", "clean tree", "nothing to commit");

  const branch = git("branch", "--show-current");
  if (branch) report("ready", "branch", branch);
  else report("missing", "branch", "none checked out → switch to one");

  const rules = RULES.filter((name) => existsSync(join(root, name)));
  if (rules.length) report("ready", "rules to read", rules.join(", "));
  else report("note", "rules to read", "none, the skill's own layout applies");

  const articles = PLACES.map((place) => join(root, place)).find((place) => existsSync(place));
  if (articles) {
    report("ready", "articles folder", relative(root, articles));
    const lessons = join(articles, "LESSONS.md");
    if (existsSync(lessons)) report("ready", "lessons to read", relative(root, lessons));
    else report("note", "lessons to read", "none yet");
  } else report("missing", "articles folder", "none → offer to create it by the repo's rules");
}
process.exit(missing ? 1 : 0);
