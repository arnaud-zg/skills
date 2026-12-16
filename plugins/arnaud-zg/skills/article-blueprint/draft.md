# The full draft

**The workbook is the only source; the Draft tab is generated from it.** Every change goes into the
workbook first: a sentence, a heading, a caption or a picture. Never type in the Draft tab.

Start the moment the last box is accepted and every paste zone holds its JSON. Nobody has to ask.

## Write the linking text

Set the writing quests and the exam to [Done](workbook.md#mark-a-step-done). Then fill workbook
section 7, **Linking text**: the whole article in order, by the blueprint's sections.

```markdown
### Cut the wait from 9 minutes to 2

[Quest 2]

Most of that wait was the same setup, run again for each test.

**Review:** To review

[Prompt A: table]

**Review:** To review

[Visual: the feedback loop]
```

- **A heading says what its section gives**: "Cut the wait from 9 minutes to 2", not "Results". No
  two are the same.
- **Your passages are written out in full**, by [voice.md](voice.md) and the rules of the Feedback
  table, with every table and code block.
- **A line in brackets stands for what another section holds**: an accepted passage, the numbers of
  a paste zone with how to show them, or a picture with its caption. Never copy it here, so that
  each text has one home.
- **Each paragraph, list and table you write has its own `**Review:**` line under it**, a dropdown
  like the quest boxes: To review, OK, Not OK. It starts on To review, and
  [only they set OK](review.md#what-counts-as-reviewed). Headings and captions follow their passage.
- Put what they must check in section 6, Still to verify.

An older workbook has no such section, or no Review lines?
[Upgrade it](review.md#upgrade-an-older-workbook).

## Where facts come from

- **Only three sources**: the interview and the boxes, the pasted data, and the README of a project
  it talks about. Never your memory. Cannot open a README? Ask for it to be pasted.
- **Label an estimate** where it stands, and say in the article what the data cannot show: a short
  period, one project, a value "not measured".
- **Describe private work in plain words**: "a booking app", never the project's name; "a change to
  the login page", never the pull request's title.

## Generate the Draft tab

1. Read the connector's guide on tabs. The first time, add a tab named **Draft** to the same doc,
   right after the workbook tab.
2. **Read the Draft tab again. Did they edit or note something there?** Copy it into the workbook
   first: an edit to the passage it belongs to, word for word, and a note to the
   [Feedback table](feedback.md). Not sure which version is newer? Ask.
3. Make the tab say what the workbook says, in the order of the linking text:
   - an accepted passage **word for word**: the correction they picked OK for, or else their own
     text
   - the numbers copied from their paste zone
   - each picture and its caption from section 4, or `[Image to add: <what it shows>]` until there
     is one. Waiting for a picture [from a repo](visuals.md#a-picture-from-a-repo)? Look there again
     first.
4. **Highlight every passage whose review is not OK**, and each accepted passage that a Feedback row
   says you rewrote. No highlight available? Start each with `[Claude]`. Never copy a Review line.
   For the final version, highlight nothing.
5. Read the tab once against the workbook: the text is the same, and nothing is missing.
6. Save both tabs and update the [scoreboard](scoreboard.md): its numbers have changed.

Generating again may replace only the blocks that differ. The result is the same: no sentence lives
in the Draft tab alone.

## Hand it over

After the first draft, set its step to Done and link the status line to the Draft tab. Then say it
in one short message, with that link:

- **What is Claude's**: the highlighted text, until they pick OK under it in the Linking text.
- **What to check**, as a short list: passages that contradict each other, numbers that are weak or
  uncertain, and the word count with its verdict. **Never pad to reach a level.**
- **What to do**: read it aloud, then tell you all they think, in any order, as one long message if
  they like. You make every change. "I am satisfied" ends the reading; it approves no passage.

While they read, [make the visuals](visuals.md). Then [take their feedback](feedback.md).
