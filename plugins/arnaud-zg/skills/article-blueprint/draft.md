# The full draft

**The workbook is the only source; the Draft tab is generated from it.** Every change goes into the
workbook first: a sentence, a heading, a caption or a picture. Never type in the Draft tab.

Start the moment the last box is accepted and every paste zone holds its JSON. Nobody has to ask.

## Write the linking text

Set the writing quests and the exam to [Done](workbook.md#mark-a-step-done). Then fill workbook
section 7, **Linking text**: the whole article in order, by the
[section map](shape.md#the-section-map). Does the map still fit the accepted passages? If not,
change it and ask again first.

```markdown
### Cut the wait from 9 minutes to 2

[Quest 2]

Most of that wait was the same setup, run again for each test.

[Prompt A: table]

[Visual: the feedback loop]
```

- **A heading says what its section gives**: "Cut the wait from 9 minutes to 2", not "Results". No
  two are the same.
- **The workbook's headings also say [what comes before](material.md#its-layout)**, after a " · ".
- **Your passages are written out in full**, by [the funnel](shape.md#the-funnel),
  [voice.md](voice.md) and the rules of the Feedback table, with every table and code block.
- **A line in brackets stands for what another section holds**: an accepted passage, the numbers of
  a paste zone with how to show them, or a picture with its caption. Never copy it here, so that
  each text has one home.
- **Leave the review for later**: its [lines](review.md#the-record) come with their answers.
- Put what they must check in section 6, Still to verify.

An older workbook has no such section? [Upgrade it](review.md#upgrade-an-older-workbook).

## Where facts come from

- **Only three sources**: the interview and the boxes, the pasted data, and the README of a project
  it talks about. Never your memory. Cannot open a README? Ask for it to be pasted.
- **Label an estimate** where it stands, and say in the article what the data cannot show: a short
  period, one project, a value "not measured".
- **Describe private work in plain words**: "a booking app", never the project's name; "a change to
  the login page", never the pull request's title.

## Code and facts

- **Run the code before it goes in**, failing then passing, and copy the exact error text. Use the
  article's own runtime and SQL dialect: what runs on SQLite can fail on Postgres. The
  `testing-trophy` skill helps with tests, if installed. Cannot run it? Say so, and put it in
  section 6.
- **Check a real-world reference**, such as a film, a date or how a machine works, in a story or a
  picture too. Not true? It goes.
- **A number with no source and no reason** is questioned, then cut: "Why 20 minutes?"
- **The link to a library or a product ends the example that shows it**, where the reader wants it,
  as a quote: `> **Try it: [name](link)**`. The article itself ends on the question to the reader.

## Generate the Draft tab

1. Read the connector's guide on tabs. The first time, add a tab named **Draft** to the same doc,
   after the chapters, and add it to every [navigation bar](chapters.md#the-navigation-bar). It
   [holds only the article](publish.md): no bar of its own, no helper line.
2. **Read the Draft tab again. Did they edit or note something there?** Copy it into the workbook
   first: an edit to the passage it belongs to, word for word, and a note to the
   [Feedback table](feedback.md). Not sure which version is newer? Ask.
3. Make the tab say what the workbook says, in the order of the linking text, with the subtitle
   right under the title:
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
6. A first draft, or a new order? [Read the whole article](shape.md#read-the-whole-article).
7. Save both tabs and update the [scoreboard](scoreboard.md): its numbers have changed.

Generating again may replace only the blocks that differ. The result is the same: no sentence lives
in the Draft tab alone.

## Link the review chapter

In the [read-aloud chapter](chapters.md#prefill), each part links to its exact section of the Draft,
and each fact to the paragraph that states it. They click, read aloud, come back and pick OK or Not
OK.

```text
https://claude.ai/artifact/<doc slug>#<draft tab id>.<block id>
```

- A part links to its heading. **The opening links to its first paragraph**, not to the title above
  the cover.
- Read the ids from the Draft tab, never guess them. **A paragraph was replaced? Point its links to
  the new one**: it has a new id. Check them all each time you generate.
- **This format is not proven.** The connector's guide does not document it, and nobody has clicked
  such a link yet. Ask the person to try one first. It only opens the tab? Link every row to the
  Draft tab instead, and name the words to look for.

## Hand it over

After the first draft, set its step to Done. Then say in one short message, with its link:

- **What is Claude's**: the highlighted text, until
  [they say it their way or approve it](review.md).
- **What to check**, as a short list: passages that contradict each other, numbers that are weak,
  and the word count with its verdict. **Never pad to reach a level.**

While they answer the questions, [make the visuals](visuals.md).
