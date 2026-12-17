// What a skill of this repository must show to climb: see docs/test-and-document.md#score-the-skills.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { QuestContext, Subject, SubjectSource } from "maturity-score/plugin";
import { defineQuest, monthsBefore, z } from "maturity-score/plugin";

const PLUGIN = "plugins/arnaud-zg";
const CHECK = `${PLUGIN}/skills/hexagonal-skill-builder/scripts/check.mjs`;

const filesUnder = (folder: string): string[] =>
  existsSync(folder)
    ? readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
    : [];

const count = (total: number, noun: string) => `${String(total)} ${noun}${total === 1 ? "" : "s"}`;

/** Every skill of the plugin. */
export const skills =
  (): SubjectSource =>
  ({ cwd }) => {
    const shelf = path.join(cwd, PLUGIN, "skills");
    const found = readdirSync(shelf, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && existsSync(path.join(shelf, entry.name, "SKILL.md")),
      )
      .map(({ name }) => ({ id: name, names: [name], dirs: [`${PLUGIN}/skills/${name}`] }));
    return Promise.resolve(found);
  };

const folderOf = ({ id }: Subject) => `${PLUGIN}/skills/${id}`;

const Report = z.object({ findings: z.array(z.unknown()) });

/** It holds the four rules of hexagonal-skill-builder, asked of its own script. */
export const wellBuilt = defineQuest({
  options: z.object({}).default({}),
  check: async (subject, _options, { run }) => {
    // It exits 1 when a skill breaks a rule, with the same report on its output.
    const output = await run("node", [CHECK, folderOf(subject), "--json"]).catch(
      (error: unknown) => {
        const { stdout } = error as { stdout?: string };
        if (!stdout) throw error;
        return stdout;
      },
    );
    const broken = Report.parse(JSON.parse(output)).findings.length;
    return { met: broken === 0, evidence: `${count(broken, "rule")} broken` };
  },
});

/** Its plugin shows it working, in `examples/<skill>/`. */
export const shownByExample = defineQuest({
  options: z.object({}).default({}),
  check: ({ id }, _options, { cwd }) => {
    const files = filesUnder(path.join(cwd, PLUGIN, "examples", id)).length;
    const evidence = files > 0 ? count(files, "example file") : `no examples/${id}/`;
    return Promise.resolve({ met: files > 0, evidence });
  },
});

/** The eval cases whose graders wait for the skill, or for one of its scripts. */
const evalsOf = ({ id, cwd }: { id: string; cwd: string }) => {
  const scripts = filesUnder(path.join(cwd, PLUGIN, "skills", id, "scripts"))
    .map((file) => path.basename(file))
    .filter((file) => /^check-.+\.mjs$/.test(file));
  const evals = path.join(cwd, PLUGIN, "evals");
  const graders = filesUnder(evals).filter(
    (file) => path.basename(path.dirname(file)) === "graders",
  );
  const names = [`(?:[\\w-]+:)?${id}"`, ...scripts.map((file) => file.replace(".", "\\."))];
  return new Set(
    graders
      .filter((file) => names.some((name) => readFileSync(file, "utf8").includes(name)))
      .map((file) => path.relative(evals, file).split(path.sep)[0]),
  );
};

/** An eval case fails when the skill does not fire. */
export const evaluated = defineQuest({
  options: z.object({ min: z.number().int().min(1).default(1) }).prefault({}),
  check: ({ id }, { min }, { cwd }) => {
    const cases = evalsOf({ id, cwd }).size;
    const evidence = cases > 0 ? count(cases, "eval case") : "no eval case waits for it";
    return Promise.resolve({ met: cases >= min, evidence });
  },
});

const datesOf = async (run: QuestContext["run"], args: string[]) =>
  (await run("git", ["log", "--format=%aI%x09%s", ...args]))
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [date = "", subject = ""] = line.split("\t");
      return { date: new Date(date), subject };
    });

/** Out for `months`, and no commit named `type(<skill>)!:` since. */
export const calm = defineQuest({
  options: z.object({ months: z.number().int().min(1).default(3) }).prefault({}),
  check: async (subject, { months }, { run, now }) => {
    const since = monthsBefore(now, months);
    const first = (await datesOf(run, ["--", `${folderOf(subject)}/SKILL.md`])).at(-1);
    if (!first) throw new Error("no commit holds it yet");
    if (first.date > since) {
      return {
        met: false,
        evidence: `out since ${first.date.toISOString().slice(0, 10)}, ${count(months, "month")} wanted`,
      };
    }
    const named = new RegExp(`^\\w+\\([^)]*\\b${subject.id}\\b[^)]*\\)!:`);
    const breaking = (await datesOf(run, ["--", folderOf(subject)])).filter(
      (commit) => commit.date > since && named.test(commit.subject),
    );
    return {
      met: breaking.length === 0,
      evidence: `${count(breaking.length, "breaking change")} in ${count(months, "month")}`,
    };
  },
});
