const SOURCE = "arnaud-zg/skills";
const AUTOMATIC = ["-g", "-y"];

/**
 * What to ask the skills CLI. With no option the run is automatic: every skill, every agent found,
 * for the whole machine. Any option replaces those defaults.
 *
 * @param {string[]} argv
 * @returns {string[] | null} null when the first word is not a command
 */
export function skillsArgs([command, ...options]) {
  const rest = options.length > 0 ? options : AUTOMATIC;
  if (command === "install") return ["add", SOURCE, ...rest];
  if (command === "update") return ["update", "--source", SOURCE, ...rest];
  return null;
}
