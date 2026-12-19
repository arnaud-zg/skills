// How this repository scores its own skills: `pnpm maturity-score`.
// Explained in docs/test-and-document.md#score-the-skills.
import { conventionalCommit, git } from "@maturity-score/git";
import { githubPullRequests } from "@maturity-score/github";
import { badgeSvg, defineGame, leaderboard } from "maturity-score";

import { calm, evaluated, shownByExample, skills, wellBuilt } from "./maturity/skill-quests.ts";

export default defineGame({
  subjects: skills(),
  levels: [
    { name: "Draft", icon: "📝", hint: "hold the four rules and show an example" },
    {
      name: "Solid",
      icon: "🧱",
      hint: "write an eval case",
      quests: { "Well built": wellBuilt(), "Shown by example": shownByExample() },
    },
    {
      name: "Proven",
      icon: "🧪",
      hint: "stay calm for 3 months",
      quests: { Evaluated: evaluated({ min: 1 }) },
    },
    { name: "Trusted", icon: "🏅", quests: { Calm: calm({ months: 3 }) } },
  ],
  outputs: [badgeSvg(), leaderboard()],
  // The round's commit, with the scope this repository uses for its own tooling.
  versionControl: git({ commitMessage: conventionalCommit({ scope: "repo" }) }),
  // `pnpm maturity-score:pr` opens the round's pull request here.
  pullRequests: githubPullRequests(),
});
