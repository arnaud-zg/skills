# You talk, I write, then publish

**Two short parts, both led by you in the conversation, before they read it aloud.** First at least
60% of the words come from the person, then they check what you claimed. Never send them through the
passages or the dropdowns on their own.

Save both tabs, then run `node ${CLAUDE_SKILL_DIR}/scripts/numbers.mjs <article folder>`. Run it
again after each answer: its `next` is the [next step](next-step.md), so they can stop at any time
and come back.

## Part 1: You talk, I write

`talk.topics` holds at most 7 topics, the most words first, each with its passages and the share it
would bring. Take the first one:

1. Read its passages, then ask **one open question about their experience**, with where they are: "1
   of 5, 33% from you. What happened on staging?" **Never show or sum up your text**: they would
   repeat it. Two or three spoken sentences are enough. Too short? One follow-up at most.
2. Replace those passages with their answer, as one paragraph. Fix only the English, and add no
   idea. What they left out goes, or becomes a passage of yours again if the reader needs it.
3. Show the result and ask: "Keep it?" On a yes, write both lines under it:

   ```markdown
   **Your words:** <what they said, word for word>

   **Review:** OK
   ```

   **Only here do you set OK**, because it is their own answer. A no? Ask what is wrong, and fix it.

4. Run the script again. `talk.answered` and `talk.of` give the next "2 of 5". A shorter answer can
   add a question. `talk.toKeep` names an answer that still waits for its "Keep it?": start there.

At 60%, say so and go to Part 2. The topics then aim for 70%: do them only if they ask.

## Part 2: What to review

`review.check` holds at most 5 of your passages with a number, or a claim a reader could contradict.
Show one at a time, with **one concrete question**, never "is this OK?": "Where does this number
come from?", "When was that not true?", "Would you say this to a colleague who knows the subject?"

- **They agree**: they pick OK in its [row of the open chapter](chapters.md#prefill), and you copy
  it. Your text needs their own OK.
- **They say it their way**: as in Part 1, plus the line `**Checked with you:** your way`.
- **They don't believe it**: cut it, and leave `**Checked with you:** cut` in its place.

**Never answer for them.** Two passages disagree, or a text and its picture? Quote both, and ask
which one is true. `review.readOnce` is what the [reading aloud](feedback.md) covers. It blocks
nothing.

## The share if all is OK

Never promise a share you have not counted. `numbers.mjs` prints `fromYou.ifAllOk`: the share if
they pick OK for every passage and answer. **Say it before they review**: "33% is from you now, 48%
if all is OK."

A rewrite lowers it. An OK counts as theirs only for a passage with a `**Your words:**` line, or for
the words of an approved [answer](chapters.md#prefill). Any other OK makes reviewed text. Is
`ifAllOk` itself under 60%? Say that OKs alone will not reach it, and ask the next question. Quest
boxes not accepted yet are not in that share.

## The record in the doc

A passage with no `**Review:**` line counts as To review: add its dropdown only when you ask about
it. "Looks good" or reading aloud is no OK. For each new OK the script prints a code under `stamp`.
Write it there before any other change: `**Review:** OK · code 3f9a1c2b`. A passage under
`changedAfterOk` was edited since: set it to To review, remove its code, and ask again.

## Ready to publish

`publish.ready` decides, not your opinion. The script reads seven rules: quest boxes accepted at 8
or more, 60% from the person, Part 2 empty, no Not OK, read aloud Done, no placeholder, and no open
line in section 6 (`Checked:` in front closes one). **You check the others**, then write `Checked`
in section 6: each number has a source or says it is an estimate, each example picture is its repo's
current one, the [shape](shape.md#read-the-whole-article) holds, and a how-to article passes the
[blind test](golden-path.md).

- **Ready**: set "Save and publish" to Ready, generate the Draft tab with no highlight, and sync.
  Then their next step is to publish it and give you the link of the post.
- **Not ready**: `next` is what to do first. Never list all of `publish.missing` as tasks.
- **They want to publish anyway?** Say once what is missing, then do it, and record their words in
  section 6: `**Publish anyway:** Yes, 2030-01-15: <their reason>`. Never block them.

## Upgrade an older workbook

Nothing is rebuilt, and no dropdown is added in advance.

1. No Linking text section? Add it at the end, from the [template](template.md), with your passages
   from the draft. Text named in `warnings` goes there too.
2. Add the template's missing lines: From you in the blueprint (it may say Human-checked), "Numbers
   counted" under the status line, and the labelled ones of "Still to verify" ("Golden path tested
   blind" only for a how-to article). "Save and publish" has no Ready? Give that row its
   [dropdown](workbook.md#build-it). No Lessons row? Add it.
3. **Remove the `**Review:** To review` dropdowns that `review.check` does not name**, in the
   article's passages only: left there, they look like work. It changes no number. Keep every OK and
   Not OK, and the dropdowns under the quest boxes.
4. Go on with `next`.

## Without a terminal

Take the sections with the most passages in the first person, and ask the same way. Say that the
share refreshes at the next sync in Claude Code.
