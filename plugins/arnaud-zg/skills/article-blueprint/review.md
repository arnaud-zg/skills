# Review, challenge, publish

**At least 60% of the words are written or checked by the person before the article is ready.** A
script counts it and lists what to review. You ask the questions; only the person answers them.

## What counts as reviewed

- **Only their own OK, on that passage, in the doc.** Never set OK, even when they ask for it in the
  conversation: give the link. Reading the article aloud once, or "looks good", does not count.
- **A change after an OK, by anyone, makes it To review again.** The script sees it by a code: for
  each new OK it prints one under `stamp`. Write it on that line before you change anything else:
  `**Review:** OK · code 3f9a1c2b`. Only write codes it printed.
- A passage under `changedAfterOk`? Set it to To review and remove its code.

## Review and challenge

1. Save both tabs, then run `node ${CLAUDE_SKILL_DIR}/scripts/numbers.mjs <article folder>`.
2. Take `review.toReady` in its order, then offer `review.toGreat`. It starts with claims and
   numbers, then their stories and opinions, then what a reader could contradict. The order comes
   from simple word rules: take a passage that matters more first, and say why.
3. Show one passage, with its link, and ask **one short question that tests whether they agree**.
   Never "is this OK?":
   - "You say the cache always helps. When was that not true?"
   - "Would you say this to a colleague who knows the subject?"
   - "Where does this number come from?"
4. **Never answer for them.** Their answer leads to one of three:
   - **They agree**: they pick OK in the doc.
   - **They say it their way**: replace the passage with their words, fix only the English, and
     write what they said under it, word for word: `**Your words:** <what they said>`. It stays To
     review until they pick OK, and then counts as written by them.
   - **They don't believe it**: cut it.
5. **Flag contradictions** as you go, between two passages, and between the text and a picture.
   Quote both and ask which one is true.
6. Generate the Draft tab, save, and run the script again.

They stop halfway? Nothing is lost: the list starts where it was.

## Ready to publish

`publish.ready` decides, not your opinion. All of these must hold:

| Rule                                                                | Checked by                           |
| ------------------------------------------------------------------- | ------------------------------------ |
| Every quest box is accepted, at 8 or more                           | script                               |
| At least 60% is human-checked                                       | script                               |
| No passage is Not OK                                                | script                               |
| Read aloud is Done                                                  | script                               |
| No placeholder is left: cover, pictures, captions, credits          | script                               |
| Section 6 has no open line. `Checked:` in front of a line closes it | script                               |
| Every number has its source or says it is an estimate               | you or the person, written `Checked` |
| Each example picture is its repo's current one                      | you or the person, written `Checked` |

For the last two, compare every number and picture yourself, then write `Checked` in place of
`To check` in section 6. One fails? Leave it, and say which.

- **Ready**: set "Save and publish" to Ready, generate the Draft tab with no highlight, and sync.
- **Not ready**: give `publish.missing` in its order, the shortest fix first, then the one to do
  now.
- **They want to publish anyway?** Say once what is missing, then do it. Write it on section 6's
  line: `**Publish anyway:** Yes, 2030-01-15: <their reason>`. Never block them, and never write it
  for them.

## Upgrade an older workbook

Nothing is rebuilt. Once, and in one call:

1. No Linking text section? Add it at the end, from the [template](template.md), and copy Claude's
   passages from the draft into it.
2. Run `numbers.mjs`. Under each passage of `review.noDropdown`, add a `**Review:**` line with a
   dropdown on **To review**. Never guess an OK from an earlier "I am satisfied".
3. Add the missing lines of the template: Human-checked in the blueprint, "Numbers counted" under
   the status line, and the first three of "Still to verify". "Save and publish" has no Ready? Give
   that row its [dropdown](workbook.md#build-it).
4. A `warnings` line names text of the draft that the workbook does not hold? Copy it there.
