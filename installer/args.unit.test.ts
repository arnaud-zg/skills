import { describe, expect, test } from "vitest";

import { skillsArgs } from "./args.mjs";

describe("the installer's commands", () => {
  test("given no option, when installing, then every skill goes to every agent found, with no question", () => {
    expect(skillsArgs(["install"])).toEqual(["add", "arnaud-zg/skills", "-g", "-y"]);
  });

  test("given any option, when installing, then the options decide alone, so a project install stays possible", () => {
    expect(skillsArgs(["install", "-a", "cursor", "-y"])).toEqual([
      "add",
      "arnaud-zg/skills",
      "-a",
      "cursor",
      "-y",
    ]);
  });

  test("given no option, when updating, then only this marketplace's skills are updated", () => {
    expect(skillsArgs(["update"])).toEqual(["update", "--source", "arnaud-zg/skills", "-g", "-y"]);
  });

  test("given any option, when updating, then the source stays this marketplace", () => {
    expect(skillsArgs(["update", "-p"])).toEqual(["update", "--source", "arnaud-zg/skills", "-p"]);
  });

  test.each([[[]], [["--help"]], [["remove"]]])(
    "given %j, when it is not a command, then there is nothing to run",
    (argv) => {
      expect(skillsArgs(argv)).toBeNull();
    },
  );
});
