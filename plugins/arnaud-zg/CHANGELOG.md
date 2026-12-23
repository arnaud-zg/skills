# @arnaud-zg/plugin-arnaud-zg

## 0.25.0

### Features

- [#164](https://github.com/arnaud-zg/skills/pull/164)
  [`0bb3c3c`](https://github.com/arnaud-zg/skills/commit/0bb3c3cc4cff1363bca1799197993114b2664716)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `skill-retro` fixes a mistake that code can
  detect with a script, a type or a lint rule, not with one more sentence to read.

- [#165](https://github.com/arnaud-zg/skills/pull/165)
  [`a87d726`](https://github.com/arnaud-zg/skills/commit/a87d7269d74a9c707166eb587f3a526888293f6c)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `article-blueprint` opens each idea with real
  work and closes it on a small real example, starts the full examples about a third of the way in,
  runs the interview in the language of the article, recaps the article when you resume, and checks
  the URL of the post before you publish.

- [#166](https://github.com/arnaud-zg/skills/pull/166)
  [`51ba2fc`](https://github.com/arnaud-zg/skills/commit/51ba2fc59982fe948aad00ccd0628cadfa1b003b)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Skills that rank work now say what each item
  gives back: leverage, neutral or overhead. `glance-audit` marks each kept finding and comment and
  puts leverage first, `skill-retro` ranks by it and drops overhead fixes, `radical-simplify`
  removes overhead first, and `stack-and-ship` asks for the priority, the due date and the leverage
  of a todo before it writes one.

- [#163](https://github.com/arnaud-zg/skills/pull/163)
  [`69c739a`](https://github.com/arnaud-zg/skills/commit/69c739a714a8b43590756c059bca7c7decb9fc25)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `radical-simplify` fixes what can lose data
  or block a release before the longest wait, and undoes a shortcut that saves no time.

- [#162](https://github.com/arnaud-zg/skills/pull/162)
  [`edbcee2`](https://github.com/arnaud-zg/skills/commit/edbcee2763cc55098fa8dd015591062326e6e585)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `testing-trophy` uses a stand-in, such as an
  in-memory database, only when it keeps the same contract, both versions are tested, and the change
  does not touch what it replaces. Otherwise it tests on the real one.

## 0.24.0

### Features

- [#155](https://github.com/arnaud-zg/skills/pull/155)
  [`78531d7`](https://github.com/arnaud-zg/skills/commit/78531d7626643e1f85e85e04c97b64f1439eb375)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `npx @arnaud-zg/skills install` finds your
  coding agents and installs every skill in them.

### Fixes

- [#154](https://github.com/arnaud-zg/skills/pull/154)
  [`1cf129c`](https://github.com/arnaud-zg/skills/commit/1cf129cf26843eb9aa7dd53c04be32406a3d20c2)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - glance-first's artifact page wraps a long
  path or word on a phone, so it no longer widens the page, and the callout's label is in sentence
  case.

## 0.23.2

### Fixes

- [#150](https://github.com/arnaud-zg/skills/pull/150)
  [`3d6fb6f`](https://github.com/arnaud-zg/skills/commit/3d6fb6fc1742a942cb0df74b26071addeb777ed4)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - `article-blueprint` plays its levels with
  `maturity-score` 0.7.0 when your articles repo has it. The levels and results stay the same.

## 0.23.1

### Fixes

- [#145](https://github.com/arnaud-zg/skills/pull/145)
  [`9e5fb4f`](https://github.com/arnaud-zg/skills/commit/9e5fb4f390f70a4882388f734eceff8ae9ab728e)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - stack-and-ship's GitHub adapter says how to
  merge a registered stack: one `merge-async` call on the top PR, since GitHub's plain merge
  endpoint refuses a stacked PR with a 403.

## 0.23.0

### Features

- [#136](https://github.com/arnaud-zg/skills/pull/136)
  [`a2d4766`](https://github.com/arnaud-zg/skills/commit/a2d476693db06c7ebc9e99dbed4d7c07b79b4f3d)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - article-blueprint shows how much of the
  article comes from you, and guides you to at least 60%. Claude asks a few open questions, at most
  7, and turns your spoken answers into the passages it had written. Then it checks at most 5 of its
  own claims with you. The scoreboard splits the words into your exact words, your answers reworded
  by AI, AI text you reviewed and the rest. A script counts every number from the saved files and
  checks the rules to publish, and the levels follow maturity-score. You can still publish anyway:
  your reason is kept in the workbook. Every reply now ends on one next step, picked by the script:
  what to do, where, and what to write back. Before anything is written, you agree on a section map:
  one job for each section, and each idea told once. Claude reads the whole article for its shape
  before you read it aloud, and goes back to the map when your feedback is about the structure. A
  photo's credit no longer counts as AI text, and an older workbook loses the "To review" dropdowns
  that ask nothing of you.

  The workbook is now a dashboard and one tab per chapter, with only one chapter open at a time: you
  say "Chapter done", Claude corrects it, closes it and opens the next. A navigation bar on top of
  every tab leads to each chapter and to the draft. For a how-to article, a fresh agent that has
  only the article tries your method before your last reading, and Claude asks you for each rule it
  missed. Claude can also prefill a chapter from your own words, for you to pick OK or Not OK. The
  article's words taken from an answer you approved count as yours, and a rule marked "(Claude
  suggestion)" never does. A chapter shows only what you must answer or review: Claude's working
  material has its own tab. In the read-aloud chapter, each part and each fact links to its place in
  the draft. Theory is told through stories anyone gets, and each example refers back to them. Your
  comments on the draft are fixed in the workbook first. Before you review, Claude says the share
  that would be yours if you picked OK everywhere.

- [#135](https://github.com/arnaud-zg/skills/pull/135)
  [`76c5101`](https://github.com/arnaud-zg/skills/commit/76c5101eb74f9d8d90c417ef95cf2303ac4c8556)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - article-blueprint runs your article from one
  link: it asks for the Claude Doc, picks up at the first step not done, marks each step, and saves
  the workbook with a script. Every new workbook has the same layout, with Next links to follow and
  a scoreboard at the top. The exam now grades each box out of 10 and proposes a highlighted
  correction, and you pick OK or Not OK. For each Not OK, it asks you what is wrong and rebuilds the
  passage from your answer. Once every box is accepted, it writes the full draft in its own Draft
  tab, with its own text highlighted, and makes the visuals while you read aloud, in one style and
  readable on a phone. It sorts your raw spoken feedback into a Feedback section, changes the
  workbook, generates the draft again from it, and marks the article Ready only once you say you are
  satisfied. Stories stay in everyday words and examples go deeper, by explain-climb when installed.
  You can switch between Claude chat and Claude Code at any time with "Continue this workbook", and
  each step done in Claude Code is committed and pushed to your articles repo by its own rules. The
  scoreboard also shows the draft's words and reading time, with a verdict from "Not enough" to
  "Great" whose levels you can change. In Claude Code, the main diagram carries a pale watermark
  made of your GitHub login.

- [#136](https://github.com/arnaud-zg/skills/pull/136)
  [`a2d4766`](https://github.com/arnaud-zg/skills/commit/a2d476693db06c7ebc9e99dbed4d7c07b79b4f3d)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - article-blueprint now goes from the idea to
  the draft on your platform with fewer calls and fewer mistakes. Four things are one command each:
  change a few words in the workbook, the draft and both tabs of the doc; record your OK under every
  passage, code blocks included; close a chapter and open the next; update only the numbers of the
  scoreboard that changed. Each next step also says how long it takes and what you will see. From
  the doc's link, the first reply says the chapter, the percent and the next step, and the same list
  of steps works in a chat with no terminal. The last chapter is one copy and one paste: the Draft
  tab holds only the article, and "draft created" is 100%. Under 60% of your own words, you can
  choose to go on. A new save of the workbook keeps your OKs on every text that did not change.

### Fixes

- [#139](https://github.com/arnaud-zg/skills/pull/139)
  [`acc03dd`](https://github.com/arnaud-zg/skills/commit/acc03dda5f46452ca83574bc6638cde46f1f020a)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - article-blueprint plays its levels with
  `maturity-score` 0.3.0 when your articles repo has it.

- [#140](https://github.com/arnaud-zg/skills/pull/140)
  [`f3deba0`](https://github.com/arnaud-zg/skills/commit/f3deba099bc4bb91ed3610011be7a5c6f1e83e08)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Every page that article-blueprint,
  glance-audit and glance-first read now fits the 2,000-token budget. The parts needed only
  sometimes sit on pages of their own, so a task that does not need them loads less, and one that
  needs them all loads slightly more. The article workbook's template keeps the same words, in three
  pages.

## 0.22.1

### Fixes

- [#133](https://github.com/arnaud-zg/skills/pull/133)
  [`1234156`](https://github.com/arnaud-zg/skills/commit/1234156ee47947190a3a8de2cd7eb0c54f9b9e5c)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Ship with shiplane 0.6.0-rc.16.

## 0.22.0

### Minor Changes

- [#131](https://github.com/arnaud-zg/skills/pull/131)
  [`5f4fd8f`](https://github.com/arnaud-zg/skills/commit/5f4fd8f87135651b7510e8d65e96dfdfba66348f)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Add article-blueprint: an interview coach
  that turns spoken ideas into an article you wrote yourself.

## 0.21.2

### Patch Changes

- [#129](https://github.com/arnaud-zg/skills/pull/129)
  [`e5bc3c7`](https://github.com/arnaud-zg/skills/commit/e5bc3c7818e9ae5439f0ed5effd068b093c3bd2f)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - claude.ai loads the plugin without warnings:
  its description fits the 500 character limit, and `plugin.json` no longer carries a `$schema` key.

## 0.21.1

### Patch Changes

- [#127](https://github.com/arnaud-zg/skills/pull/127)
  [`4dc7db6`](https://github.com/arnaud-zg/skills/commit/4dc7db67cdb3e3a7d2be1b6c446199db78e05c21)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - claude.ai accepts the plugin again: an
  example shipped a second `.claude-plugin/plugin.json`, and claude.ai refuses a plugin that holds
  more than one.

## 0.21.0

### Minor Changes

- [#124](https://github.com/arnaud-zg/skills/pull/124)
  [`ea46f7c`](https://github.com/arnaud-zg/skills/commit/ea46f7ca7e48b9fa2542ebe8a1af562c870b6c1c)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - glance-audit checks a claim of absence
  against the whole set, two independent ways, and names its exact noun.

- [#123](https://github.com/arnaud-zg/skills/pull/123)
  [`7dcb698`](https://github.com/arnaud-zg/skills/commit/7dcb69814a7be4f221c4529050c5078dce5e58c6)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - glance-first gives every status its reason,
  links ticket keys and pull requests, and keeps status pages current.

### Patch Changes

- [#125](https://github.com/arnaud-zg/skills/pull/125)
  [`54f37e8`](https://github.com/arnaud-zg/skills/commit/54f37e89c6f834ffc05a7e0c5e6587001f89a596)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - plain-language and stack-and-ship load with
  their name and description again: a colon in each description broke its YAML.

## 0.20.0

### Minor Changes

- [#119](https://github.com/arnaud-zg/skills/pull/119)
  [`4833901`](https://github.com/arnaud-zg/skills/commit/483390153b1675bc5043ec0059a52acf1d52f742)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - radical-simplify follows The Algorithm more
  closely, and credits it: a requirement has an owner with an `@` handle, a person or a team alias,
  the boldest cuts come with the sign that would bring them back, and speed means the whole cycle. A
  project can protect its rules with a `constraints` adapter, every removal says why the thing
  existed, and the count and first change come first. A port in front of a database, the network or
  money is no longer called a needless layer.

## 0.19.0

### Minor Changes

- [#116](https://github.com/arnaud-zg/skills/pull/116)
  [`2be2e99`](https://github.com/arnaud-zg/skills/commit/2be2e992955d546e06ffb04bd58696e31b799bd8)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - doc-compass gives every README lead the same
  shape: two lines for a repository's root README (the promise in bold, then one line of proof), one
  bold sentence for a package README.

## 0.18.0

### Minor Changes

- [#114](https://github.com/arnaud-zg/skills/pull/114)
  [`9cd7b6a`](https://github.com/arnaud-zg/skills/commit/9cd7b6a59425ae6e77f0cd81560ed77f568612d4)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - usage-runway is removed.

  Why it is no longer needed:

  - Claude Code now stops when a usage limit lands, knows when that limit resets, and resumes the
    work by itself once it has. Waiting out a reset was the half of the skill a caller relied on
    most, and the host now does it.
  - The other half, a GO or PARK before work starts, could not see a limit coming. The skill dropped
    its token ceiling after the ones it derived from three limit hits spread elevenfold (8.7M, 5.3M,
    about 804k), so its verdict came from the clock alone: a window with hours left and almost no
    credit still said GO.
  - When it did say PARK on the clock alone, it was wrong to. A reset brings more credit, so a job
    that runs across one is fine. Never Be Late's production line parked a night run twice for over
    two hours with no limit hit, and had to add an adapter that turns those PARKs back into GO.

  What to do instead: nothing to migrate. Callers that ran it when installed (skill-retro, Never Be
  Late's production line, Kipik Academy's audit-and-conquer) already go on without it. Keep the one
  rule it made followable: a limit may land between units of work, never inside one, so split long
  work into units that each leave the repo in a good state.

### Patch Changes

- [#111](https://github.com/arnaud-zg/skills/pull/111)
  [`065689c`](https://github.com/arnaud-zg/skills/commit/065689c0d57aea1609b1a86ad5d54d6c0e995ca8)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - explain-climb picks each comparison for the
  reader's question, and names one question it cannot answer.

## 0.17.0

### Minor Changes

- [#112](https://github.com/arnaud-zg/skills/pull/112)
  [`75eda1f`](https://github.com/arnaud-zg/skills/commit/75eda1f9b9f167d3ef08f0dfb1600ea8d4110e12)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - doc-compass: a README's docs table gets a 📜
  Changelog row when a CHANGELOG.md sits beside it, and the entry rule checks it; after a breaking
  change, only the latest docs are rewritten.

## 0.16.1

### Patch Changes

- [#109](https://github.com/arnaud-zg/skills/pull/109)
  [`d976db7`](https://github.com/arnaud-zg/skills/commit/d976db7b252116012925d5759d8f945f173220c0)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - The docs read more easily: steps as numbered
  lists, fields as tables, and each README opens with what it does for you.

## 0.16.0

### Minor Changes

- [#106](https://github.com/arnaud-zg/skills/pull/106)
  [`f53d9be`](https://github.com/arnaud-zg/skills/commit/f53d9be2aaddcb6ba4a0133b8676f430ac33857b)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - New explain-climb skill: explains anything
  from its value, in everyday words, to the technical details, so every reader stops where they have
  enough.

- [#104](https://github.com/arnaud-zg/skills/pull/104)
  [`0f75a4e`](https://github.com/arnaud-zg/skills/commit/0f75a4e1bad9c8527d20fb811726d21dead42c39)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - doc-compass: three new rules (titled, listed,
  entry) keep every docs set framed alike, and write.md, backed by research.md, leads with the
  product's value, explains it from everyday words down to the details, and picks the form each
  piece of content needs.

### Patch Changes

- [#105](https://github.com/arnaud-zg/skills/pull/105)
  [`05fd7b4`](https://github.com/arnaud-zg/skills/commit/05fd7b42818cddf5d43d5cf3eb08b1aa3de74e2b)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Each skill's docs open with what it does for
  you, in everyday words, and its Explanation climbs from that to the details.

## 0.15.1

### Patch Changes

- [#102](https://github.com/arnaud-zg/skills/pull/102)
  [`7855862`](https://github.com/arnaud-zg/skills/commit/7855862ea960ac4067f919f0df538245d20c6212)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - stack-and-ship puts only issues on the board,
  never a pull request: the estimate goes on the issue's item, and opening a PR no longer adds it.
  The board domain page names the issue-status adapter without linking outward to it.

## 0.15.0

### Minor Changes

- [#100](https://github.com/arnaud-zg/skills/pull/100)
  [`48542cf`](https://github.com/arnaud-zg/skills/commit/48542cf89a036e7398a13f7aab64e5c1c11497e6)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - stack-and-ship gets a `github-issue-status`
  board adapter: it sets GitHub's issue status on the issue itself, marks Waiting on the project's
  status field and keeps the estimate on the project. A project adapter's Board section picks it
  with `Adapter: github-issue-status`.

## 0.14.0

### Minor Changes

- [#96](https://github.com/arnaud-zg/skills/pull/96)
  [`d02f7e8`](https://github.com/arnaud-zg/skills/commit/d02f7e89ffe3620bec0950558f05fc60187b7cc5)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - glance-first takes an optional `people` list
  in the brief: who owns the work, with a name, a role and an optional avatar. The check requires
  the name, allows six entries, refuses an email as an avatar, and the banned-character scan reads
  the names and roles.

- [#96](https://github.com/arnaud-zg/skills/pull/96)
  [`d02f7e8`](https://github.com/arnaud-zg/skills/commit/d02f7e89ffe3620bec0950558f05fc60187b7cc5)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - glance-first draws the artifact target as a
  report: a ruled figures strip, a goal ladder, a two-track dataflow with owners, a ports table and
  readable comment sheets, from a new `adapters/report-template.html`.

### Patch Changes

- [#97](https://github.com/arnaud-zg/skills/pull/97)
  [`742429e`](https://github.com/arnaud-zg/skills/commit/742429e34f7f44b5036a7271e0a292442a260aa2)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Ship with shiplane 0.6.0-rc.6.

## 0.13.1

### Patch Changes

- [#94](https://github.com/arnaud-zg/skills/pull/94)
  [`b62b4c9`](https://github.com/arnaud-zg/skills/commit/b62b4c9f6f207d1a01b336359f0765491ecc4e22)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - skill-retro: a gate the session obeyed that
  the person questions or the record contradicts is a `wrong` finding, and the retro is in scope
  when a person later finds what an earlier retro missed.

## 0.13.0

### Minor Changes

- [#90](https://github.com/arnaud-zg/skills/pull/90)
  [`d98e62c`](https://github.com/arnaud-zg/skills/commit/d98e62c31b7c8410806d1e4e951fb04ef7914ecc)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Score each glance-audit comment from 1 to 10
  with a reason, and write each Challenge and Ask as Problem, Proposal and Example. glance-first
  draws copy snippets as review cards with a score meter, a collapsed reason and a Posted tick.

- [#91](https://github.com/arnaud-zg/skills/pull/91)
  [`cf7f657`](https://github.com/arnaud-zg/skills/commit/cf7f657582e368ed3adf5d5e8dbc6278a7fb7e1a)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - stack-and-ship applies only the labels a
  project's adapter names, and none when it names none. A PR title already carries its type, so a
  type label is opt-in.

### Patch Changes

- [#92](https://github.com/arnaud-zg/skills/pull/92)
  [`47e2a99`](https://github.com/arnaud-zg/skills/commit/47e2a999e209fcc382056f169e43337d8df4cb81)
  Thanks [@arnaud-zg](https://github.com/arnaud-zg)! - Releases go through shiplane
  0.6.0-nightly.21, and each shipped pull request gets a release comment.

## 0.12.0

### Minor Changes

- Print plain-language notes on docs with "plain": true.

### Patch Changes

- Score the five regex graders that never ran.

## 0.11.0

### Minor Changes

- Write status reports in plain language.
- Write reports in plain language.
- Write tutorial and how-to steps at plain-language strict level.
- Write commit subjects and PR bodies at plain-language standard level.
- Write the TLDR and each line at plain-language standard level.
- Write verdicts at plain-language standard level and comments at light.
- Write the redesign in plain language and judge it by the count.
- Guard that each output step names its plain-language level.
- Write any output in plain language, after Simplified Technical English.

## 0.10.0

### Minor Changes

- Add optional performance budget rules.
- Keep every project adapter in .agents/adapters/<skill>/.

## 0.9.2

### Patch Changes

- Ship a change from branch to stacked pull request by your house rules.
- Add optional mutation testing rules.
- Version forced to 0.9.2 instead of 0.10.0: Adding a new skill, stack-and-ship: commit, open and
  stack pull requests by a project's house rules

## 0.9.1

### Patch Changes

- Link the port contract instead of copying it into each skill.

## 0.9.0

### Minor Changes

- Flag links that open a folder listing.

## 0.8.0

### Minor Changes

- Add a ports and adapters skill that every skill's ports link to.

## 0.7.2

### Patch Changes

- Add a skill that lowers the Big O of slow code.

## 0.7.1

### Patch Changes

- Name every test by its layer, so the suite holds the trophy.

## 0.7.0

### Minor Changes

- b8957f9: Install in Codex, Cursor and GitHub Copilot CLI, not only Claude Code. The plugin ships a
  `.codex-plugin/` and a `.cursor-plugin/` manifest beside the Claude one, at the same version, and
  every skill that runs a script says what `${CLAUDE_SKILL_DIR}` means in an agent that does not set
  it. The example skill no longer leaks into `npx skills add` listings.

## 0.6.2

### Patch Changes

- 1125598: testing-trophy: write tests as Given / When / Then and plan from acceptance criteria as
  scenarios

## 0.6.1

### Patch Changes

- f8de7e6: testing-trophy: its SKILL.md frontmatter parses, so the skill loads with its description
- 9ffdb7a: doc-compass: each docs set reads the examples/ folder beside it, and the test scan steps
  over broken links and build output. testing-trophy: the same scan fix.

## 0.6.0

### Minor Changes

- b6049c5: Add the testing-trophy skill: plan, write and audit tests by the testing trophy, with a
  check for the suite's shape
- ecfbc8b: doc-compass: add the examples rule, always on. Every reference and how-to page links an
  example file from `examples/` (or the `examples` folder in doc-compass.json), and a test of the
  project names it. Ships a tested example for every skill.

### Patch Changes

- a5330bf: hexagonal-skill-builder: an absolute path passed to the check is checked, no longer
  reported missing

## 0.5.1

### Patch Changes

- f5f29f5: doc-compass: add the "say it once, link the rest" guard.

## 0.5.0

### Minor Changes

- 4cb221f: Add glance-audit, skill-retro and usage-runway skills, extracted from a project and made
  generic.

## 0.4.0

### Minor Changes

- cdc82ab: glance-first: a new skill that presents any piece of work so a reader gets the key
  information in under one minute: the answer, the key numbers, then at most four blocks that each
  open on a diagram. A Node script checks the brief before it is drawn as an artifact page, a pull
  request body, terminal text or a Markdown file. Ships its four Diataxis pages and an eval.

  doc-compass: every page now opens glance-first (the answer line, the key numbers, then a picture
  before the prose), written with the glance-first skill when it is installed.

## 0.3.0

### Minor Changes

- 679b4f5: doc-compass: a new skill that writes Diataxis documentation and keeps it true. It ships
  templates that form a whole `docs/` folder (index, tutorial, how-to, reference, explanation,
  decision records, gravestone), four verbs (create, place, maintain, audit), and
  `scripts/check-docs.mjs`, which checks a docs folder for pages no index reaches, broken links and
  anchors, missing breadcrumbs, decisions superseded one way only, stale "generated from" headers,
  long pages and banned strings.
- ab48cf4: radical-simplify: a new skill that rebuilds a process, product or UI into its simplest,
  fastest version, working strictly through Question, Remove, Simplify, Reimagine, Accelerate,
  Automate, and ending with a counted before and after. Instructions only, with its four Diataxis
  pages and an eval.

### Patch Changes

- d7366c5: doc-compass: `framed` accepts a link to the `README.md` of a folder above the page, so a
  docs set nested inside another (a plugin's docs holding one folder per skill) passes with its own
  section index in the breadcrumb.
- 4743bf5: hexagonal-skill-builder: the entry now routes to a new `create.md` for creating or
  editing a skill, and its map is a list, cutting `SKILL.md` from about 1,435 to 845 tokens. The
  plugin README and reference turn their wide tables into lists to fit the context budget.
- 52c12cd: The plugin README now presents all three skills, hexagonal-skill-builder, doc-compass and
  radical-simplify, with one install section and a docs table. hexagonal-skill-builder's own README
  and its four pages move to `docs/hexagonal-skill-builder/`, like the other two skills.

## 0.2.1

### Patch Changes

- bee28d3: The marketplace is now named `arnaud-zg-skills`, so the plugin installs as
  `arnaud-zg@arnaud-zg-skills` instead of `arnaud-zg@arnaud-zg`. Slash commands are unchanged:
  `/arnaud-zg:hexagonal-skill-builder`.

  To switch, in Claude Code:

  ```sh
  /plugin uninstall arnaud-zg@arnaud-zg
  /plugin marketplace remove arnaud-zg
  /plugin marketplace add arnaud-zg/skills
  /plugin install arnaud-zg@arnaud-zg-skills
  ```

  In a team's `.claude/settings.json`, rename the `extraKnownMarketplaces` key from `arnaud-zg` to
  `arnaud-zg-skills`, and `"arnaud-zg@arnaud-zg"` to `"arnaud-zg@arnaud-zg-skills"` under
  `enabledPlugins`.

## 0.2.0

### Minor Changes

- ad109f9: The plugin is now `arnaud-zg`, so its skill reads `/arnaud-zg:hexagonal-skill-builder`
  instead of `/hexagonal-skill-builder:hexagonal-skill-builder`, and later skills from this
  marketplace join it under the same name. The skill itself is unchanged, and so is
  `npx skills add`.

  If you installed 0.1.0 in Claude Code, swap the plugin:

  ```sh
  /plugin uninstall hexagonal-skill-builder@arnaud-zg
  /plugin install arnaud-zg@arnaud-zg
  ```

  and in a team's `.claude/settings.json`, replace `"hexagonal-skill-builder@arnaud-zg"` with
  `"arnaud-zg@arnaud-zg"` under `enabledPlugins`.

### Patch Changes

- ad109f9: The plugin has an icon, and its tests no longer pass the whole environment to the check
  they run.
- 2fc882d: The plugin now lives in [arnaud-zg/skills](https://github.com/arnaud-zg/skills). Install
  it from there:

  ```sh
  /plugin install arnaud-zg --marketplace arnaud-zg/skills
  npx skills add arnaud-zg/skills --skill hexagonal-skill-builder
  ```

  If you added the marketplace from `arnaud-zg/configs`, it keeps working for one more release, then
  stops: run `/plugin marketplace remove arnaud-zg` and `/plugin marketplace add arnaud-zg/skills`.

## 0.1.0

### Minor Changes

- 28abaa8: First release. Write Agent Skills, and check them against four rules a script can hold:
  named, small, resolves, tested. Every finding comes with its file, its line and its fix, and seven
  guards cover what no script can see.
