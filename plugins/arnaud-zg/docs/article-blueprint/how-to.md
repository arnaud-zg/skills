# 🛠️ How-to guides

[📚 Docs home](../../../../docs/README.md) › [🎙️ article-blueprint](README.md) ›
[🚀 Tutorial](tutorial.md) · **🛠️ How-to** · [📖 Reference](reference.md) ·
[💡 Explanation](explanation.md)

**Use it in Claude chat, continue anywhere, sync, and carry lessons to the next article.** New here?
Start with the [Tutorial](tutorial.md).

- [Set it up in Claude Code](#set-it-up-in-claude-code)
- [Use it in Claude chat](#use-it-in-claude-chat)
- [Continue from anywhere](#continue-from-anywhere)
- [Sync an article](#sync-an-article)
- [Go through the exam](#go-through-the-exam)
- [Make it yours](#make-it-yours)
- [Read the draft aloud](#read-the-draft-aloud)
- [Publish it](#publish-it)
- [Sign the main picture](#sign-the-main-picture)
- [Carry lessons to the next article](#carry-lessons-to-the-next-article)

## Set it up in Claude Code

1. Run `/plugin install arnaud-zg --marketplace arnaud-zg/skills`.
2. Connect the Claude Docs connector, by its own setup instructions.
3. Start Claude Code in your articles repo, and type `/arnaud-zg:article-blueprint`.

Claude asks for your workbook's link or a new idea, then checks the rest. It asks which language the
article is in, and runs the interview in it. No articles folder yet? It offers to create one by your
repo's rules.

## Use it in Claude chat

1. Zip the skill's folder, from a clone of this repository:

   ```sh
   cd plugins/arnaud-zg/skills && zip -r ~/article-blueprint.zip article-blueprint
   ```

2. Upload the zip in the skills section of Claude's settings. It needs code execution turned on.
3. Turn on the Claude Docs connector.
4. In a new chat, say "Use article-blueprint, run the pre-flight".

Upload a new zip to update it.

## Continue from anywhere

Start in Claude chat, go on in Claude Code, and come back days later. Say this in either one. The
line is also in the workbook's **Material for Claude** tab:

```text
Use article-blueprint. Continue this workbook: <link to the Claude Doc>
```

Claude reads the doc, says in one line where things stand, and picks up at the first step that is
not finished. Mid-interview, it recaps the title, the main idea and the examples first. In the doc,
click **Do this next** on the Workbook tab to land on what is yours to do. The bar on top of every
tab takes you to any chapter, and to the draft.

## Sync an article

In Claude Code, each step that turns **Done** is saved to your articles repo: the workbook, the
draft, the pictures and the data. Claude commits and pushes by your repo's rules, never to its main
branch.

Chat cannot do that. Back in Claude Code, say "Sync my article" with the link, or continue the
workbook: Claude syncs first. The **Saved in the articles repo** line says which steps are saved,
and when. To save without Claude Code, ask for the markdown export in chat.

## Go through the exam

1. Fill the boxes of the open chapter, following the **Next** link under each one.
2. Say "Chapter done". The writing quests go to **In review**.
3. Click **Do this next**, on the Workbook tab. Each box shows your grade out of 10 and the reason
   above it, and a highlighted correction under it. Your own text has not moved.
4. Pick **OK** or **Not OK** under each correction. For a Not OK, add a note beside it if you like,
   or rewrite your box.
5. Say "Chapter done" again. Claude reads the chapter and counts the OK, the Not OK and the ones
   left.
6. Claude takes the Not OK boxes one at a time and asks what is wrong, unless your note already says
   it. Answer as you like, dictation included: it rebuilds the passage from your words and sets the
   box back to **To review**.
7. Review those boxes again. Repeat as many times as you need. Once every correction is OK, Claude
   closes the chapter and opens the next. You never go back to a closed one: say what you would
   change, and Claude does it.

## Make it yours

1. **You talk, Claude writes.** Claude asks a few open questions about your experience, at most 7,
   one at a time: "1 of 5, 33% from you. What happened on staging?" Two or three spoken sentences
   are enough. Claude fixes the English, shows the result and asks "Keep it?"
2. Stop when you like, and come back to the next question. At 60%, this part is done.
3. **Check what Claude claimed**: at most 5 passages, one question each. Agree and pick OK, say it
   your way, or cut it.

For a how-to article, Claude then gives the article alone to a fresh agent that must apply your
method. What it cannot decide is a gap, and Claude asks you for the missing rule. The score it gives
is its own opinion, not a measure.

Meanwhile, Claude makes the pictures. Then you [read the draft aloud](#read-the-draft-aloud).

**A workbook from an earlier version?** Say "Continue this workbook" in Claude Code. Claude adds the
few missing lines, removes the "To review" dropdowns that ask nothing of you, and asks the first
question.

## Read the draft aloud

1. Open the **Draft** tab, from the bar on top of any tab. Your accepted passages are there word for
   word. The passages Claude wrote are highlighted until you say them your way or approve them.
2. Look at the points Claude lists: contradictions, uncertain numbers, and the word count. The
   scoreboard says if the length is enough; its [levels](reference.md) are yours to change.
3. Read it out loud. Claude has already read it whole, for ideas told twice, the order and the
   rhythm, and asked you before moving or cutting your words. Meanwhile, Claude makes the pictures
   for the theory, each one understood at a glance on a phone. It uses the `glance-first` and
   `impeccable` skills if you have them. For an example that refers to a repo, it takes the repo's
   own picture, unchanged, even from a pull request that is still open. The repo has none yet? A
   placeholder waits for it, and Claude looks again each time.
4. Say everything you think, in one long message and in any order, dictation included. The step goes
   to **In review**. Do not rewrite lines in the Draft tab: it is generated from the workbook. If
   you did, Claude copies your edit into the workbook first.
5. Claude saves each point in the workbook's **Feedback** section, in your words. A point about this
   article changes that passage in the workbook. A point about how Claude writes becomes a rule for
   all its passages. A sentence you accepted changes only if you spoke about it. Then Claude
   generates the draft again. Is the order wrong, or an idea told twice? Say so: Claude goes back to
   the section map and reworks the whole article, rather than one passage. A small remark on one
   sentence goes faster: Claude changes those words everywhere in one run, and answers with the new
   sentence.
6. Read again, and repeat as many times as you need.
7. Pick **OK** or **Not OK** for each part of the draft and each claim, in chapter 5, then say
   "Chapter done". Once every part is OK, the step turns **Done**.

## Publish it

1. Once every [rule to publish](reference.md#ready-to-publish) holds, Claude saves the final version
   as `article.md` and turns "Create the draft" to **Ready**. Until then, it gives you the one thing
   to do next.
2. Open the **Draft** tab: it holds only the article. Select all, copy, and paste it in a new post
   on your platform. Chapter 6 lists what a paste leaves out, such as the title's own field, and how
   many pictures to count.
3. Check the post's URL in the platform's settings: short, with the main keywords. It can't change
   safely once the email goes out.
4. Say "draft created". That is 100%. Give the link of the post later, if you like.

**Under 60% from you, and fine with it?** Say "go on as it is". Claude writes your choice down,
stops the questions, and tells you the share. You can also ask it to suggest an answer, and approve
it: it counts as reviewed, not as yours. To skip every rule that is left, say "publish anyway", with
why.

## Sign the main picture

Give Claude your GitHub login once. In Claude Code, it builds a watermark into the article's main
diagram: one huge, very pale GitHub logo behind the drawing, made of rows of your login, and your
signature at the bottom right. Every word keeps a clear margin, and Claude measures the contrast. A
diagram made in chat gets it at the next sync.

A picture from a repo is used unchanged. If a picture in one of your repos lacks your credit, Claude
opens a pull request there to add it, and takes the picture from that branch. You merge it.

The drawings stay in the article's `sources/` folder. In a public repo, anyone can open that folder,
so leave it out of git if that matters to you. The watermark makes your name harder to remove, never
impossible.

## Carry lessons to the next article

Once Claude has the link of your post, it asks three questions, one at a time, and adds your answers
to `LESSONS.md`, with the rules on how Claude writes that you gave while reading aloud. In chat,
they wait in the workbook for the next sync. The next pre-flight reads them.

## Example

[`workbook.md`](../../examples/article-blueprint/workbook.md): one quest and one prompt, before
anyone fills them. [`examples.integration.test.ts`](../../examples/examples.integration.test.ts)
checks that each holds every field of the template.
