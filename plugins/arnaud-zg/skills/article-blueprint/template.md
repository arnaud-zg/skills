**🏠 Workbook** · Chapter 1 · Chapter 2 · Chapter 3 · Chapter 4 · Chapter 5 · Chapter 6 · 📄 Draft

# <Title>: article workbook

**Do this next:** [Chapter 1: your ideas](#chapter-1-your-ideas)

**Numbers counted:** not yet. A script counts them at each sync in Claude Code.

<the scoreboard: the level, then quest grade, article progress, words, reading time and from you>

| Chapter                   | Status                |
| ------------------------- | --------------------- |
| 1. Your ideas             | Open                  |
| 2. Your key sentences     | Opens after chapter 1 |
| 3. Pictures and numbers   | Opens after chapter 2 |
| 4. Your golden path       | Opens after chapter 3 |
| 5. Read aloud and approve | Opens after chapter 4 |
| 6. Create the draft       | Opens after chapter 5 |

📦 Material for Claude: its own tab, nothing to do there.

---

🏠 Workbook · **Chapter 1** · Chapter 2 · Chapter 3 · Chapter 4 · Chapter 5 · Chapter 6 · 📄 Draft

# Chapter 1: your ideas

Read your words and the section map. Say to Claude what is wrong, or that you agree on the map.

Everything is from you unless it is marked _(Claude suggestion)_.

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

## 2. What you said, section by section

**<Section>.** <their own words from the interview>

**Next:** say to Claude if you agree on the section map, then `Chapter done`

---

🏠 Workbook · Chapter 1 · **Chapter 2** · Chapter 3 · Chapter 4 · Chapter 5 · Chapter 6 · 📄 Draft

# Chapter 2: your key sentences

Write in each box, then click the Next link under it. After the exam, pick OK or Not OK under each
correction.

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

**Next:** say to Claude: `Chapter done`

---

🏠 Workbook · Chapter 1 · Chapter 2 · **Chapter 3** · Chapter 4 · Chapter 5 · Chapter 6 · 📄 Draft

# Chapter 3: pictures and numbers

Run each prompt, then paste its JSON output in its zone.

## 4. Visuals

- **<Visual>:** <what it shows, its format, and the platform's limits>
  - **Picture:** not made yet.
  - **Caption:** not written yet.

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

**Next:** say to Claude: `Chapter done`

---

🏠 Workbook · Chapter 1 · Chapter 2 · Chapter 3 · **Chapter 4** · Chapter 5 · Chapter 6 · 📄 Draft

# Chapter 4: your golden path

Write your method as steps and rules.

### Quest 2: your golden path (<n> min)

- **Raw material:** <the steps and rules they said in the interview>
- **Mission:** a reader can do it alone, from this text only.
- **Constraint:** numbered steps, then the rule for each choice: when to do it, when not, when to
  stop.
- **Win:** the reader starts today, with no question left.

**Your answer.** Pass bar: every step says what to do, and every choice has its rule.

> Write here.

**Next:** say to Claude: `Chapter done`

---

🏠 Workbook · Chapter 1 · Chapter 2 · Chapter 3 · Chapter 4 · **Chapter 5** · Chapter 6 · 📄 Draft

# Chapter 5: read aloud and approve

Click a part, read it aloud, come back and pick OK or Not OK. Do the same for each fact. Not OK?
Write what is wrong beside it.

### Does it sound like you?

| Part of the draft                        | Review    | What is wrong |
| ---------------------------------------- | --------- | ------------- |
| [<section>](<its link in the Draft tab>) | To review |               |

### Is it true?

| What the article says                                   | Review    | What is wrong |
| ------------------------------------------------------- | --------- | ------------- |
| [<one claim Claude wrote>](<the link of its paragraph>) | To review |               |

**Next:** say to Claude: `Chapter done`

---

🏠 Workbook · Chapter 1 · Chapter 2 · Chapter 3 · Chapter 4 · Chapter 5 · **Chapter 6** · 📄 Draft

# Chapter 6: create the draft

1. Open the Draft tab, select all and copy.
2. Paste it in a new post on <platform>. <what the paste leaves out, such as the title's own field>
3. Check that the <n> pictures are there.

**Next:** say to Claude: `draft created`

---

# 📦 Material for Claude

You have nothing to do here.

```toc

```

## 0. Game plan

**Continue from anywhere:** `Use article-blueprint. Continue this workbook: <link>`

**Saved in the articles repo:** nothing yet.

### Chapter 1

| Done? | Step              | Time    | Exactly what to do                   | Done when                                          |
| ----- | ----------------- | ------- | ------------------------------------ | -------------------------------------------------- |
| Done  | 1. Pre-flight     | <n> min | Give Claude this doc's link, once.   | Every check says ready.                            |
| To do | 2. First snapshot | <n> min | Nothing. Claude saves this workbook. | The commit is in the repo, or you have the export. |

### Chapter 2

| Done? | Step              | Time    | Exactly what to do                                                                       | Done when                                                            |
| ----- | ----------------- | ------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| To do | 3. Writing quests | <n> min | [Start Quest 1](#3-writing-quests). Write in the box, then click the Next link under it. | In review: every box has your text. Done: every box passes the exam. |
| To do | 4. Exam           | <n> min | Say to Claude: `Chapter done`. Then pick OK or Not OK under each correction.             | Every box passes.                                                    |

### Chapter 3

| Done? | Step                   | Time    | Exactly what to do                                                           | Done when            |
| ----- | ---------------------- | ------- | ---------------------------------------------------------------------------- | -------------------- |
| To do | 5. Measurement prompts | <n> min | [Start at Prompt A](#5-prompts-to-run). Run each prompt, do not wait for it. | Every prompt runs.   |
| To do | 6. Paste the data      | <n> min | [Go to the paste zones](#5-prompts-to-run). Paste each JSON output.          | Every zone has JSON. |

### Chapter 4

| Done? | Step           | Time    | Exactly what to do                                                                  | Done when                |
| ----- | -------------- | ------- | ----------------------------------------------------------------------------------- | ------------------------ |
| To do | 7. Golden path | <n> min | [Start Quest 2](#chapter-4-your-golden-path). Write your method as steps and rules. | The box passes the exam. |

### Chapter 5

| Done? | Step          | Time    | Exactly what to do                                                                                             | Done when                     |
| ----- | ------------- | ------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| To do | 8. Full draft | <n> min | Nothing. Claude writes the linking text here, then generates the Draft tab.                                    | The full draft is in its tab. |
| To do | 9. Read aloud | <n> min | Read the Draft tab out loud and pick OK or Not OK for each part. Then tell Claude all you think, in any order. | Every part is OK.             |

### Chapter 6

| Done?     | Step                 | Time    | Exactly what to do                                                                | Done when                      |
| --------- | -------------------- | ------- | --------------------------------------------------------------------------------- | ------------------------------ |
| Not ready | 10. Create the draft | <n> min | Copy the whole Draft tab into a new post on <platform>, then say `draft created`. | The draft is on your platform. |

### Later, once the post is live

| Done? | Step        | Time    | Exactly what to do                                            | Done when               |
| ----- | ----------- | ------- | ------------------------------------------------------------- | ----------------------- |
| To do | 11. Lessons | <n> min | Give Claude the post's link, then answer its three questions. | Your answers are saved. |

## 6. Still to verify

- **Numbers have a source or say estimate:** To check
- **Example pictures match their repos:** To check
- **Whole article read for its shape:** To check
- **Golden path tested blind:** To check
- **Go on below the share:** No
- **Publish anyway:** No
- <a claim still labelled an estimate, an impression or a Claude suggestion>

## 7. Linking text

The whole article in order. Claude writes it here, and the Draft tab is generated from it.

Nothing yet.

## 8. Feedback

Read the draft aloud, then say what you think. Claude sorts it here, in your words.

| Date | Your words | About | What Claude did |
| ---- | ---------- | ----- | --------------- |
|      |            |       |                 |
