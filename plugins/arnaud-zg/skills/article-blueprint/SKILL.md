---
name: article-blueprint
description:
  Interviews a person until their spoken ideas become a tech article in their own words. It
  challenges them one question at a time, builds a workbook of writing quests and measurement
  prompts in a Claude Doc, then runs it step by step from the doc's link, saving it, grading the
  answers and filling the gaps. Works in Claude chat and Claude Code. Use when asked to "write an
  article", "turn my ideas into an article", "interview me for a blog post", "challenge my article
  idea", "grade my workbook", "continue this workbook", "sync my article", or when
  "/arnaud-zg:article-blueprint" is typed.
argument-hint: "[link to the workbook, or article idea]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/*.mjs *)
---

# Article Blueprint

**The person writes the sentences that matter. Claude asks, grades, corrects and connects.**

`${CLAUDE_SKILL_DIR}` is this skill's folder. Claude Code sets it; in another agent, use the folder
that holds this file.

## Start

1. **No link and no idea given?** Ask one thing: "Paste the link to your workbook's Claude Doc, or
   tell me the idea for a new article."
2. **A link**: run the [pre-flight](#1-pre-flight), then [resume](workbook.md#resume). Never ask for
   the link again. "Sync my article": [sync](save.md).
3. **An idea**: run the pre-flight, then the interview.

Then run the steps one by one, and stop only when it is the person's turn. End every step the same
way: check its "Done when", [mark it done](workbook.md#mark-a-step-done), [sync](save.md), and say
the **one** next action, with its link.

## Rules for every phase

- **Never invent content.** Everything comes from the person, or carries "(Claude suggestion)".
- **Do the work, ask only for a decision.**
- **The doc holds the state**, never only the conversation: they switch between chat and Claude
  Code.
- **Change the workbook, never the Draft tab**: the draft is generated from it.
- **Show, don't tell.** In chat: the result, then one link. A script counts every number.
- **One short question at a time**, above all in voice: they may be walking or running.
- **Challenge, don't guide.** When they can't answer, ask from another angle, with a concrete
  scenario from their own material.
- **Protect ownership.** They write first. Corrections wait for their OK.
- **Flag contradictions and vague claims.** Ask for the real number and its source, or label it an
  estimate. Name a person or a private project only with their yes.

## 1. Pre-flight

Report each item as ready or missing, in one list.

1. The Claude Docs connector answers a read: the workbook, or any doc.
2. With a terminal: `node ${CLAUDE_SKILL_DIR}/scripts/preflight.mjs .` reports the repo. Read the
   rules and the lessons it names, and apply them. Without one, ask for `LESSONS.md` to be pasted,
   for a new article only.
3. A time box is agreed: what the workbook says is left, or 60 to 120 minutes.

**No articles folder?** Offer to create it the way the repo's rules add a folder. On a yes, create
and commit it, then carry on. For anything else missing, say exactly what to set up, and wait.

## 2. Interview

Cover the seven subjects of [interview.md](interview.md), and close once the list of gaps is empty
or the time box is over.

## 3. Workbook

Build one Claude Doc by [workbook.md](workbook.md), then give its link.

## 4. Exam

It starts when they ask for it. An empty box or paste zone? Link to it and stop there. Otherwise
follow [exam.md](exam.md): a grade and a highlighted correction for each box. They pick OK or Not OK
in the doc.

## 5. Fill the gaps

Start as soon as the last box is accepted, without waiting to be asked:

1. [Write the linking text](draft.md) in the workbook, then generate the **Draft** tab.
2. [Make the visuals](visuals.md) while they read it aloud.
3. [Take their feedback](feedback.md), and repeat until they say they are satisfied.
4. [Review and challenge](review.md) until it is ready to publish.

## 6. Lessons

After publishing, ask one at a time: what slowed you down, which question unlocked the most, what
would you skip next time? Offer each Feedback rule on how Claude writes.

Write it all to `LESSONS.md` in the articles folder, never to this skill: an update would erase it.
If they maintain this skill, offer a pull request too. Without a terminal, keep the lines in the
Feedback table for the next sync.
