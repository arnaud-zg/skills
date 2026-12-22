// How this marketplace releases its plugins, with shiplane: `pnpm shiplane` opens the release PR,
// and once it merges, tags each plugin `<name>--v<version>` and publishes its changelog section as
// the GitHub release. Nothing deploys a plugin: merging the release PR is what ships it. The
// installer behind `npx @arnaud-zg/skills` is the one unit that also goes to npm.
import { changesetsVersioning, headings, lines, presets } from "@shiplane/changesets";
import { gitSourceControl } from "@shiplane/git";
import {
  gitHubActionsCiPipeline,
  gitHubCodeHost,
  releaseCommentPresets,
  releaseComments,
} from "@shiplane/github";
import { npmPackageRegistry } from "@shiplane/npm";
import { agentPlugin, defineRelease, publishedPackage, releaseFlow } from "shiplane";

const sourceControl = gitSourceControl();
const codeHost = gitHubCodeHost();

export default defineRelease({
  units: ["plugins/*", "installer"],
  tag: "plugin",
  flow: releaseFlow({
    sourceControl,
    codeHost,
    ciPipeline: gitHubActionsCiPipeline(),
    // Each PR that should release a plugin carries a changeset (`pnpm changeset`), and
    // `changeset version` consumes them in the release PR. Release
    // notes: one line per change, with a link to its PR.
    versioning: changesetsVersioning({
      version: ["pnpm", "-s", "changeset:version"],
      line: lines.compact,
      thanks: presets.none,
      headings: headings.impact,
    }),
  }),
  // From this machine, with your own npm sign-in: no npm token or permission is kept on GitHub.
  via: "local",
  // Follow the run each release starts until it ends.
  watch: true,
  // Changesets bumps each plugin's package.json; agentPlugin() writes the new version into its
  // agent manifests (.claude-plugin, .codex-plugin, .cursor-plugin) in the same release PR.
  // The installer waits on npm until it is approved with 2FA.
  modules: [
    agentPlugin(),
    publishedPackage({ packageRegistry: npmPackageRegistry({ staged: true }) }),
  ],
  // A plugin has no test step: agents install what main holds.
  releasePath: ["tagged"],
  features: [
    // Once a version is released, each PR it holds gets one comment saying so.
    releaseComments({
      codeHost,
      sourceControl,
      comment: releaseCommentPresets.standard,
    }),
  ],
});
