---
name: article-blueprint
description:
  Interviews a person until their spoken ideas become a tech article they wrote themselves. It
  challenges them one question at a time, builds a workbook of writing quests and measurement
  prompts in a Claude Doc, grades the answers, then fills the gaps. Works in Claude chat and Claude
  Code. Use when asked to "write an article", "turn my ideas into an article", "interview me for a
  blog post", "challenge my article idea", "grade my workbook", to resume an article workbook, or
  when "/arnaud-zg:article-blueprint" is typed.
argument-hint: "[article idea, or link to its workbook]"
---

# Article Blueprint

**The person writes the sentences that matter. Claude asks, grades and connects.** The target is the
argument, or the idea in the conversation. Given a workbook, resume at the first phase not done.

## Rules for every phase

- **Never invent content.** Everything comes from the person, or carries "(Claude suggestion)".
- **One short question at a time, and short replies**, above all in voice: they may be walking or
  running.
- **Challenge, don't guide.** When they can't answer, ask again from another angle, with a concrete
  scenario from their own material. Never answer for them.
- **Protect ownership.** They write the key sentences. You fill the gaps between them.
- **Flag contradictions and vague claims.** Ask for the real number and its source, or label it an
  estimate or an impression.

## 1. Pre-flight

Report each item as ready or missing. If one is missing, say exactly what to set up, and stop until
it is fixed.

1. The Claude Docs connector answers a read.
2. With a terminal: this is the articles git repo, its working tree is clean, and its rules
   (`README.md`, `CLAUDE.md`) are read.
3. A time box is agreed: 60 to 120 minutes by default.

Then read `LESSONS.md` in the articles folder, if there is one, and apply it. Without a terminal,
ask the person to paste it.

## 2. Interview

Cover these in the order the conversation takes, within the time box. Keep a running list of gaps,
and go through it before closing.

- **Reader**: audience and platform.
- **Thesis**: one sentence, and the line they would say to a friend.
- **Theory and examples**: the split, and a story or picture for each idea.
- **Examples**: the origin story, how it works, its limits, and what others said, pushback included.
- **Evidence**: what can be measured, from which data, and what must stay private.
- **Visuals**: images, diagrams, charts, and what the platform allows.
- **Form**: tone, I or we, length, title, opening, transition, closing, call to action.

## 3. Workbook

Build one Claude Doc by [workbook.md](workbook.md), then [save](#save) it before any writing starts.

## 4. Exam

When the person says they are done, grade every answer box and paste zone against its pass bar:
**pass**, or **redo** with one specific reason. List all the redos at once, and repeat until
everything passes. Never rewrite an answer.

## 5. Fill the gaps

1. Keep their sentences word for word.
2. Draft the connecting text, and highlight every passage you wrote, or mark it `[Claude]`.
3. Copy each number from its paste zone into the chosen table or chart.
4. Ask them to read it aloud, and to rewrite any highlighted line that doesn't sound like them.
5. Remove the highlights once they agree, then [save](#save) again.

## 6. Lessons

After publishing, ask one at a time: what slowed you down, which question unlocked the most, what
would you skip next time? Add the answers to `LESSONS.md` in the articles folder, never to this
skill: an update would erase them. Without a terminal, hand over the lines to paste there.

## Save

- **With a terminal**: export the doc to markdown into the article's folder, by the repo's rules, or
  `articles/<yyyy-mm>-<slug>/` when it has none: `workbook.md` after phase 3, `article.md` after
  phase 5. Visuals go in its `assets/`, pasted JSON results in its `data/`. Show the diff, then
  commit those files only.
- **Without one**: export the doc as markdown, and tell the person to have Claude Code save it.
