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

**📦 Material for Claude** is the last tab under Workbook: the game plan, the checks of section 6,
the linking text and the feedback log. It starts with "You have nothing to do here" and a link to
the open chapter: move that link too. It is no chapter, so it is in no navigation bar and not in the
table. Never send the person there: ask in the conversation, or with a row of the open chapter.

**A review and your material share a tab?** Text cannot move between tabs, and typing it again can
lose some. So leave the material where it is and rename that tab, put "You have nothing to do here"
on its first line, and make a new tab for the chapter. Then point every bar, the dashboard and the
table to the new tab.

| Chapter                   | The person                                    |
| ------------------------- | --------------------------------------------- |
| 1. Your ideas             | checks their words and agrees the section map |
| 2. Your key sentences     | writes the quests                             |
| 3. Pictures and numbers   | runs the prompts, pastes the data             |
| 4. Your golden path       | writes the method in their own words          |
| 5. Read aloud and approve | answers, reviews, reads aloud                 |
| 6. Publish                | publishes, then gives the lessons             |

**The article teaches no method?** Leave out chapter 4, and the "Golden path" line of section 6.
Number the chapters again, with no gap.

## Open and close

The status is **Closed**, **Open** or **Opens after chapter N**, word for word. The first chapter
that is not closed is the open one, and the script stops on any other mix.

1. The person answers the open chapter, then says `Chapter done`.
2. You correct it, by [the exam](exam.md) when it has boxes. Something is left for them, such as an
   OK to pick? Say so: they say `Chapter done` again after it.
3. Nothing left? Set its steps to Done in the game plan, close it, open the next one, and move the
   "Do this next" link to it. One call for all.
4. [Sync](save.md), then end on the [next step](next-step.md).

**The person never reopens a closed chapter.** A later remark about it is said in the conversation,
and you make the change there, by the rules of [their feedback](feedback.md#where-a-change-goes).
The draft is still generated from every chapter, closed ones included.

## Prefill

They have already said it, in a quest, the interview or the conversation? **Prefill the chapter's
answers from their own words, for them to review**, in place of an empty box:

```markdown
### 1. How do you decide that you can skip something?

> If it has the same contract and it was tested before, I can skip it.

**Review:** To review · from Quest 4

### Rules you never said (Claude suggestion)

> If a shortcut saves no time, undo it.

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
one per claim to confirm, from `review.check`. An OK on a claim is their OK on its passage: copy it
to that passage's Review line. You changed a part? Set its row back to To review.

## The navigation bar

The first line of every tab, Workbook and Draft included: home, every chapter in order, then the
Draft. The current page is in bold, with no link:

> 🏠 Workbook · Chapter 1 · **Chapter 2** · Chapter 3 · 📄 Draft

- Each other name is a mention of its tab (ref `file/<tab id>`), by the connector's guide on tabs.
- **A tab is added or renamed? Update every bar**, in one call. No Draft tab yet? Leave it out until
  there is one.
- It is navigation, not content. The scripts drop it when they save or count. **Never copy it into
  the post**: say so when you give the Draft to publish.

## In the saved files

`snapshot.mjs` joins the dashboard, the chapters in order, then the material, into one
`workbook.md`. So export **every** tab at each sync, closed chapters too. It stops when one is
missing.

An older workbook split by hand? Give its dashboard a `| Chapter | Status |` table, and start each
chapter tab with its bar, then `# Chapter N: title`.
