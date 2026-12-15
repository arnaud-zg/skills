# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**Use it in Claude chat, resume an article, and carry lessons to the next one.** New here? Start
with the [Tutorial](tutorial.md).

- [Set it up in Claude Code](#set-it-up-in-claude-code)
- [Use it in Claude chat](#use-it-in-claude-chat)
- [Resume an article](#resume-an-article)
- [Save an article started in chat](#save-an-article-started-in-chat)
- [Carry lessons to the next article](#carry-lessons-to-the-next-article)

## Set it up in Claude Code

1. Run `/plugin install arnaud-zg --marketplace arnaud-zg/skills`.
2. Connect the Claude Docs connector, by its own setup instructions.
3. Start Claude Code in your articles repo, and ask "Run the article-blueprint pre-flight".

Every check comes back ready.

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

Claude picks up at the first phase not done.

## Save an article started in chat

1. Ask for the markdown export at the end of the chat.
2. In Claude Code, inside your articles repo, ask Claude to save it as the article's `workbook.md`
   or `article.md`.

## Carry lessons to the next article

After publishing, say "article published, run the lessons". Claude asks three questions and adds
your answers to `LESSONS.md`. In chat, paste the lines there yourself. The next pre-flight reads
them.

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one measurement prompt,
before anyone fills them.
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) checks that each holds
every field of the template.
