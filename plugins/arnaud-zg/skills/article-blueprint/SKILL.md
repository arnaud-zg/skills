---
name: article-blueprint
description:
  Interviews a person until their spoken ideas become a tech article in their own words. It
  challenges them one question at a time, builds a workbook of writing quests and measurement
  prompts in a Claude Doc, then runs it step by step from the doc's link, saving it, grading the
  answers and filling the gaps. Works in Claude chat and Claude Code. Use when asked to "write an
  article", "turn my ideas into an article", "interview me for a blog post", "challenge my article
  idea", "grade my workbook", to resume an article workbook, or when "/arnaud-zg:article-blueprint"
  is typed.
argument-hint: "[link to the workbook, or article idea]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/*.mjs *)
---

# Article Blueprint

**The person writes the sentences that matter. Claude asks, grades and connects.**

`${CLAUDE_SKILL_DIR}` is this skill's folder. Claude Code sets it; in another agent, use the folder
that holds this file.

## Start

1. **No link and no idea given?** Ask one thing: "Paste the link to your workbook's Claude Doc, or
   tell me the idea for a new article."
2. **A link**: read the doc, run the [pre-flight](#1-pre-flight), then go to the first step of its
   game plan that is not Done. Never ask for the link again.
3. **An idea**: run the pre-flight, then the interview.

Then run the steps one by one. Do yours without waiting to be asked, and stop only when it is the
person's turn. End every step the same way: check its "Done when",
[mark it done](workbook.md#mark-a-step-done), and say the **one** next action, with its link.

## Rules for every phase

- **Never invent content.** Everything comes from the person, or carries "(Claude suggestion)".
- **Do the work, ask only for a decision.** They write, then say OK or Not OK.
- **Show, don't tell.** Status is big, coloured and short. In chat: the result, then one link.
- **One short question at a time**, above all in voice: they may be walking or running.
- **Challenge, don't guide.** When they can't answer, ask from another angle, with a concrete
  scenario from their own material.
- **Protect ownership.** They write first. Your corrections use their words, and stay highlighted
  beside the original until they pick OK.
- **Flag contradictions and vague claims.** Ask for the real number and its source, or label it an
  estimate. Name a person or a private project only with their yes.

## 1. Pre-flight

Report each item as ready or missing, in one list.

1. The Claude Docs connector answers a read: the workbook, or any doc.
2. With a terminal: `node ${CLAUDE_SKILL_DIR}/scripts/preflight.mjs .` reports the repo. Read the
   rules and the lessons it names, and apply them. Without one, ask for `LESSONS.md` to be pasted.
3. A time box is agreed: what the workbook says is left, or 60 to 120 minutes.

**No articles folder?** Offer to create it the way the repo's rules add a folder. On a yes, create
and commit it, then carry on. For anything else missing, say exactly what to set up, and wait.

## 2. Interview

Cover the seven subjects of [interview.md](interview.md), and close once the list of gaps is empty
or the time box is over.

## 3. Workbook

Build one Claude Doc by [workbook.md](workbook.md), always in the format of its template. Give its
link, then [save it](save.md) before any writing starts.

## 4. Exam

It starts when they ask for it. An empty box or paste zone? Link to it and stop there. Otherwise
follow [exam.md](exam.md): a grade out of 10 above each box, a highlighted correction under it, and
the [scoreboard](scoreboard.md) at the top. They pick OK or Not OK, round after round. A workbook
found In review resumes here, never at the first quest.

## 5. Fill the gaps

1. Keep word for word the text they settled on: their own, or the correction they OK'd.
2. Draft the connecting text, and highlight every passage you wrote, or mark it `[Claude]`.
3. Copy each number from its paste zone into the chosen table or chart.
4. Ask them to read it aloud, and to rewrite any highlighted line that doesn't sound like them.
5. Remove the highlights once they agree, then [save it](save.md) as the article.

## 6. Lessons

After publishing, ask one at a time: what slowed you down, which question unlocked the most, what
would you skip next time? Add each change they asked for along the way in how this works.

Write it all to `LESSONS.md` in the articles folder, never to this skill: an update would erase it.
If they maintain this skill, offer a pull request too. Without a terminal, hand over the lines.
