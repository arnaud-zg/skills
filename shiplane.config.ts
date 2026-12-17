// How this marketplace releases its plugins, with shiplane: `pnpm shiplane` opens the release PR,
// and once it merges, tags each plugin `<name>--v<version>` and publishes its changelog section as
// the GitHub release. Nothing deploys a plugin: merging the release PR is what ships it.
import { changesetsVersioning, headings, lines, presets } from "@shiplane/changesets";
import { gitSourceControl } from "@shiplane/git";
import {
  gitHubActionsCiPipeline,
  gitHubCodeHost,
  releaseCommentPresets,
  releaseComments,
} from "@shiplane/github";
import { agentPlugin, defineRelease, releaseFlow } from "shiplane";

const sourceControl = gitSourceControl();
const codeHost = gitHubCodeHost();

export default defineRelease({
  units: ["plugins/*"],
  tag: "plugin",
  flow: releaseFlow({
    sourceControl,
    codeHost,
    ciPipeline: gitHubActionsCiPipeline(),
    // Each PR that should release a plugin carries a changeset (`pnpm changeset`), and
    // `changeset version` consumes them in the release PR. Release
    // notes: one line per change, with a link to its PR.
    versioning: changesetsVersioning({
      // Scores the skills too: the release PR commits .maturity-score/ with the versions.
      version: ["pnpm", "-s", "changeset:version"],
      line: lines.compact,
      thanks: presets.none,
      headings: headings.impact,
    }),
  }),
  // Follow the run each release starts until it ends.
  watch: true,
  // Changesets bumps each plugin's package.json; agentPlugin() writes the new version into its
  // agent manifests (.claude-plugin, .codex-plugin, .cursor-plugin) in the same release PR.
  modules: [agentPlugin()],
  // A plugin has no test step: agents install what main holds.
  releasePath: ["released"],
  features: [
    // Once a version is released, each PR it holds gets one comment saying so.
    releaseComments({
      codeHost,
      sourceControl,
      comment: releaseCommentPresets.standard,
    }),
  ],
});
