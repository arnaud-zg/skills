# <Title>: article workbook

Follow the **Next** links. Claude does the rest.

**Legend.** Everything is from you unless it is marked _(Claude suggestion)_.

---

## 0. Game plan

**Status today.** <n> of 10 steps done, about <n> minutes left. **Next:**
[2. First snapshot](#0-game-plan)

**Continue from anywhere:** `Use article-blueprint. Continue this workbook: <link>`

**Saved in the articles repo:** nothing yet.

**Numbers counted:** not yet. A script counts them at each sync in Claude Code.

<the scoreboard: the level, then quest grade, article progress, words, reading time and from you>

| Done?     | Step                   | Time    | Exactly what to do                                                                                                     | Done when                                                            |
| --------- | ---------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Done      | 1. Pre-flight          | <n> min | Give Claude this doc's link, once.                                                                                     | Every check says ready.                                              |
| To do     | 2. First snapshot      | <n> min | Nothing. Claude saves this workbook.                                                                                   | The commit is in the repo, or you have the export.                   |
| To do     | 3. Measurement prompts | <n> min | [Start at Prompt A](#5-prompts-to-run). Run each prompt, do not wait for it.                                           | Every prompt runs.                                                   |
| To do     | 4. Writing quests      | <n> min | [Start Quest 1](#3-writing-quests). Write in the box, then click the Next link under it.                               | In review: every box has your text. Done: every box passes the exam. |
| To do     | 5. Paste the data      | <n> min | [Go to the paste zones](#5-prompts-to-run). Paste each JSON output.                                                    | Every zone has JSON.                                                 |
| To do     | 6. Exam                | <n> min | Say to Claude: `Grade my workbook`. Then pick OK or Not OK under each correction.                                      | Every box passes.                                                    |
| To do     | 7. Full draft          | <n> min | Nothing. Claude writes the linking text here, then generates the Draft tab.                                            | The full draft is in its tab.                                        |
| To do     | 8. Read aloud          | <n> min | Read the Draft tab out loud, then tell Claude all you think, in any order. Repeat until you can say: `I am satisfied`. | You say you are satisfied.                                           |
| Not ready | 9. Save and publish    | <n> min | Publish the Draft tab on <platform>, then give Claude the post's link.                                                 | The post is live.                                                    |
| To do     | 10. Lessons            | <n> min | Answer Claude's three questions.                                                                                       | Your answers are saved.                                              |

---

## 1. Article blueprint

- **Title:** <title> (backup: <second title>)
- **Platform:** <platform, and what it allows>
- **Audience:** <who it is for, and who it is not for>
- **Length:** <low>-<high> words (OK from <half of low>)
- **From you:** ready from 60%, great from 70%
- **Pictures signed:** <GitHub login, on the main picture>
- **Voice:** <tone, I or we>
- **Core line (yours):** <the one sentence they would say to a friend>
- **Split:** <share of theory and of examples>

**Section map**

| Section   | Its one job    | Its example or story | Not here: told in      |
| --------- | -------------- | -------------------- | ---------------------- |
| <section> | <one sentence> | <one, theirs>        | <an idea: its section> |

**Section map agreed:** No

---

## 2. What you said, section by section

**<Section>.** <their own words from the interview>

---

## 3. Writing quests

Timer on. No editing. Write as you talk to a friend.

### Quest 1: <passage> (<n> min)

- **Raw material:** <their words from the interview>
- **Mission:** <what the passage must do for the reader>
- **Constraint:** <one limit, such as "3 sentences, no jargon">
- **Win:** <how a reader reacts when it works>

**Your answer.** Pass bar: <what the exam checks, answerable by yes or no>

> Write here.

**Next:** [Example openers](#example-openers)

### Example openers

- **Mission:** the first sentence of each example, in your words.

**Your answer.** Pass bar: one sentence per example.

> Example 1: write here.
>
> Example 2: write here.

**Next:** say to Claude: `Grade my workbook`

---

## 4. Visuals

- **<Visual>:** <what it shows, its format, and the platform's limits>
  - **Picture:** not made yet.
  - **Caption:** not written yet.

---

## 5. Prompts to run

Run each prompt where its data lives.

### Prompt A: <the question the number answers>

```text
<what to count, from which data, over which period>
Leave out <what must stay private>. Write "not measured" rather than guess.

Output ONLY this JSON:
{ "<field>": 0, "period": "", "source": "" }
```

**Shown as:** <the table or chart>. Pass bar: valid JSON, every field filled or "not measured".

**Paste zone: Prompt A output (JSON)**

> Paste here.

**Next:** [3. Writing quests](#3-writing-quests), or say to Claude: `Grade my workbook`

---

## 6. Still to verify

- **Numbers have a source or say estimate:** To check
- **Example pictures match their repos:** To check
- **Whole article read for its shape:** To check
- **Publish anyway:** No
- <a claim still labelled an estimate, an impression or a Claude suggestion>

---

## 7. Linking text

The whole article in order. Claude writes it here, and the Draft tab is generated from it.

Nothing yet.

---

## 8. Feedback

Read the draft aloud, then say what you think. Claude sorts it here, in your words.

| Date | Your words | About | What Claude did |
| ---- | ---------- | ----- | --------------- |
|      |            |       |                 |
