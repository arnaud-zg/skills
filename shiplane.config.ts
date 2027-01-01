// How this marketplace releases its plugins, with shiplane: `pnpm shiplane` opens the release PR,
// merges it with no review (`autoRelease`), then tags each plugin `<name>--v<version>` and publishes its changelog section as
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
  // No `via`: each installer publish asks, GitHub Actions or this machine. No npm token is kept on
  // GitHub: npm trusts ship.yml.
  // Follow the run each release starts until it ends.
  watch: true,
  // Changesets bumps each plugin's package.json; agentPlugin() writes the new version into its
  // agent manifests (.claude-plugin, .codex-plugin, .cursor-plugin) in the same release PR.
  modules: [agentPlugin(), publishedPackage({ packageRegistry: npmPackageRegistry() })],
  // No test step: `pnpm shiplane try` publishes a branch of the installer, and agents install a plugin
  // from any branch. The step has autoRelease: the release PR is merged with no review.
  releasePath: "straight-to-production",
  features: [
    // Once a version is released, each PR it holds gets one comment saying so.
    releaseComments({
      codeHost,
      sourceControl,
      comment: releaseCommentPresets.standard,
    }),
  ],
});
