# The chapters

**One tab per chapter, only one open at a time, and in it only what the person must answer or
review.** What is closed stays closed.

## The tabs

| Tab         | Holds                                                                                                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workbook    | a dashboard, and nothing else: one "Do this next" link, the [scoreboard](scoreboard.md), the table of chapters with their status, and one last line that names the material |
| Chapter 1…6 | one chapter each, nested under Workbook, from its `# Chapter N: title` line                                                                                                 |
| Draft       | the article, [generated](draft.md#generate-the-draft-tab)                                                                                                                   |

Never merge two chapters into one tab, and never put a chapter's content on the dashboard.

**📦 Material for Claude**, the last tab under Workbook, holds your working material. Its layout and
what goes there: [material.md](material.md). Never send the person there: ask in the conversation,
or with a row of the open chapter.

| Chapter                   | The person                                    |
| ------------------------- | --------------------------------------------- |
| 1. Your ideas             | checks their words and agrees the section map |
| 2. Your key sentences     | writes the quests                             |
| 3. Pictures and numbers   | runs the prompts, pastes the data             |
| 4. Your golden path       | writes the method in their own words          |
| 5. Read aloud and approve | answers, reviews, reads aloud                 |
| 6. Create the draft       | pastes the article on the platform            |

**The article teaches no method?** Leave out chapter 4, and the "Golden path" line of section 6.
Number the chapters again, with no gap.

## Open and close

The status is **Closed**, **Open** or **Opens after chapter N**, word for word. The first chapter
that is not closed is the open one, and the script stops on any other mix.

1. The person answers the open chapter, then says `Chapter done`.
2. You correct it, by [the exam](exam.md) when it has boxes. Something is left for them, such as an
   OK to pick? Say so: they say `Chapter done` again after it.
3. Nothing left? Close it and open the next, in one call:

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/chapter.mjs <article folder> --reads <path> --doc <link>
   ```

   It prints one batch to [send as it is](connector.md): the steps set to Done, both statuses, a ✅
   on the tab's name, and "Do this next". It first needs a read of the doc, and a `view` of the
   Workbook tab and of the material. It refuses while something is left, and says what. In chat,
   make the same changes in one call.

4. [Update the scoreboard](scoreboard.md#fill-it-in), [commit](save.md), then end on the
   [next step](next-step.md).

**The person never reopens a closed chapter.** A later remark about it is said in the conversation,
and you make the change there, by the rules of [their feedback](feedback.md#where-a-change-goes).
The draft is still generated from every chapter, closed ones included.

## Prefill

They have already said it, in a quest, the interview or the conversation? **Prefill the chapter's
answers from their own words, for them to review**, in place of an empty box:

```markdown
### 1. How do you choose a night train?

> I look at the arrival time first, because a cheap train that lands at 4 am costs me a day.

**Review:** To review · from Quest 4

### Rules you never said (Claude suggestion)

> Book the lower bunk.

**Review:** To review
```

- **Name the source of each answer.** No source? It is a suggestion, or a question to ask.
- **What they never said goes in its own block**, under a heading with "(Claude suggestion)".
- The review is a dropdown: To review, OK, Not OK. A Not OK needs a word on what is wrong, under it.
  **You never set OK.**
- **Counting**: the script counts as theirs the words of the article in a run of 8 or more that an
  OK'd answer also holds. An OK'd suggestion is reviewed text, never theirs. The rest counts for
  nothing.

**The read-aloud chapter works the same way**, with two tables: one row per part of the draft, and
one per claim to confirm, from `review.check`. Each row
[links to its place in the Draft](draft.md#link-the-review-chapter). Once every row is OK,
[record it](review.md#the-record). You changed a part on your own? Set its row back to To review.

## The navigation bar

The first line of every tab but the Draft: home, every chapter in order, then the Draft. The current
page is in bold, with no link:

> 🏠 Workbook · Chapter 1 · **Chapter 2** · Chapter 3 · 📄 Draft

- Each other name is a mention of its tab (ref `file/<tab id>`), which follows the tab's name.
- A tab is added? Update every bar, in one call. No Draft tab yet? Leave it out until there is one.
- **The Draft tab has no bar**: it [holds only the article](publish.md). The scripts drop the one of
  an older draft.

## In the saved files

`snapshot.mjs` joins every tab into one `workbook.md`, so export them **all** at each sync, closed
chapters too. It stops when one is missing.
