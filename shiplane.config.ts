// How this marketplace releases its plugins, with shiplane: `pnpm shiplane` opens the release PR,
// and once it merges, tags each plugin `<name>--v<version>` and publishes its changelog section as
// the GitHub release. Nothing deploys a plugin: merging the release PR is what ships it.
import { changesetsVersioning } from "@shiplane/changesets";
import { gitSourceControl } from "@shiplane/git";
import { gitHubActionsCiPipeline, gitHubCodeHost, releaseComments } from "@shiplane/github";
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
    // `changeset version` consumes them in the release PR. Release notes come from
    // @changesets/changelog-github: each line links its PR and thanks its author.
    versioning: changesetsVersioning(),
  }),
  // Nothing ships through GitHub Actions, so there is no ship.yml.
  via: "local",
  // Changesets bumps each plugin's package.json; agentPlugin() writes the new version into its
  // agent manifests (.claude-plugin, .codex-plugin, .cursor-plugin) in the same release PR.
  modules: [agentPlugin()],
  // Each PR in a shipped version, and the issues it relates to, gets a comment saying it shipped.
  features: [releaseComments({ codeHost, sourceControl })],
});
