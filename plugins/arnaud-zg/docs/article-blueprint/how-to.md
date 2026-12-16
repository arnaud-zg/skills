# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**Use it in Claude chat, resume an article, and carry lessons to the next one.** New here? Start
with the [Tutorial](tutorial.md).

- [Set it up in Claude Code](#set-it-up-in-claude-code)
- [Use it in Claude chat](#use-it-in-claude-chat)
- [Resume an article](#resume-an-article)
- [Go through the exam](#go-through-the-exam)
- [Read the draft aloud](#read-the-draft-aloud)
- [Save an article started in chat](#save-an-article-started-in-chat)
- [Carry lessons to the next article](#carry-lessons-to-the-next-article)

## Set it up in Claude Code

1. Run `/plugin install arnaud-zg --marketplace arnaud-zg/skills`.
2. Connect the Claude Docs connector, by its own setup instructions.
3. Start Claude Code in your articles repo, and type `/arnaud-zg:article-blueprint`.

Claude asks for your workbook's link or a new idea, then checks the rest. No articles folder yet? It
offers to create one by your repo's rules.

## Use it in Claude chat

1. Zip the skill's folder, from a clone of this repository:

   ```sh
   cd plugins/arnaud-zg/skills && zip -r ~/article-blueprint.zip article-blueprint
   ```

2. Upload the zip in the skills section of Claude's settings. It needs code execution turned on.
3. Turn on the Claude Docs connector.
4. In a new chat, say "Use article-blueprint, run the pre-flight".

Upload a new zip to update it.

## Resume an article

Give the link to its workbook:

```text
/arnaud-zg:article-blueprint <link to the Claude Doc>
```

Claude picks up at the first step that is not finished, and marks each step as it goes. In the doc,
click the **Next** link at the top to land on what is yours to do.

## Go through the exam

1. Fill the boxes, following the **Next** link under each one.
2. Say "Grade my workbook". The writing quests go to **In review**.
3. Click the **Next** link at the top. Each box shows your grade out of 10 and the reason above it,
   and a highlighted correction under it. Your own text has not moved.
4. Pick **OK** or **Not OK** under each correction. For a Not OK, add a note beside it if you like,
   or rewrite your box.
5. Say "Reviewed". Claude reads the whole doc and counts the OK, the Not OK and the ones left.
6. Claude takes the Not OK boxes one at a time and asks what is wrong, unless your note already says
   it. Answer as you like, dictation included: it rebuilds the passage from your words and sets the
   box back to **To review**.
7. Review those boxes again. Repeat as many times as you need. Once every correction is OK, the step
   is **Done**, and Claude goes straight on to the draft.

## Read the draft aloud

1. Open the **Draft** tab, by the link on the workbook's status line. Your accepted passages are
   there word for word. Every paragraph and bullet Claude wrote is highlighted.
2. Look at the points Claude lists: contradictions, uncertain numbers, and the word count.
3. Read it out loud. Meanwhile, Claude replaces the image placeholders with the visuals it can make,
   in one style and readable on a phone, and polishes the headings and its own lines. It uses the
   `impeccable` skill if you have it.
4. Say everything you think, in one long message and in any order, dictation included. You can also
   edit the tab or leave notes in it. The step goes to **In review**.
5. Claude saves each point in the workbook's **Feedback** section, in your words. A point about this
   article changes that part of the draft. A point about how Claude writes becomes a rule for all
   its passages. A sentence you accepted changes only if you spoke about it.
6. Read again, and repeat as many times as you need. The passages Claude wrote stay highlighted.
7. Say "I am satisfied" once every line is yours. Only then do the highlights go, the step turns
   **Done**, and "Save and publish" turns **Ready**.
8. Say "Save the final version": the Draft tab becomes `article.md`.

## Save an article started in chat

1. Ask for the markdown export at the end of the chat.
2. In Claude Code, inside your articles repo, ask Claude to save it as the article's `workbook.md`
   or `article.md`.

## Carry lessons to the next article

After publishing, say "article published, run the lessons". Claude asks three questions and adds
your answers to `LESSONS.md`, with the rules on how Claude writes that you gave while reading aloud.
In chat, paste the lines there yourself. The next pre-flight reads them.

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one prompt, before
anyone fills them. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts)
checks that each holds every field of the template.
