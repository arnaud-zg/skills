# The visuals

**Understood at a glance, on a phone, before the text around it is read.** Each visual of workbook
section 4 has one of three sources:

| It shows                                             | Where the picture comes from                                  |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| an idea of the theory, or a chart of the pasted data | You make it, by the rules below.                              |
| an example that refers to a repo                     | [That repo](#a-picture-from-a-repo). Never draw or redraw it. |
| a photo or a screenshot                              | The person. Tell them, and its placeholder stays.             |

## A picture from a repo

1. Look in the repo's README, then in its assets, then in its open pull requests. Take the picture
   that shows the example, and use it **unchanged**: no new style, no crop, no version for phones.
   Too small to read on a phone? Say so, and leave it.
2. **An open pull request is enough: never wait for the merge.** Take the picture from its branch,
   and write `From pull request #<n>, not merged yet` beside it in section 4. Then generate the
   draft. Before publishing, compare it with the default branch: if it changed in review, take the
   new one. Not merged yet? Say so, and let them decide.
3. No picture there? Write `Waiting for a picture in <repo>` as its Picture in workbook section 4.
   The draft shows `[Image to add: <what it shows>, from <repo>]`.
4. **Look again on each resume, and each time you generate the draft.** Once the picture is there,
   use it.

5. **No author credit on it**, the GitHub logo and their login at the bottom right? In a repo of
   theirs, open a pull request that adds it through the repo's own generator and by its rules, never
   merge it, and take the picture from that branch. Never sign a copy for the article. No generator,
   or the repo is someone else's? Use the picture as it is, and tell them.

You cannot open the repo? Ask for the picture. A private repo is named only with their yes.

## A picture you make

Use the `glance-first`, `dataviz` and `impeccable` skills if they are installed. These rules hold
without them.

- **The title is the answer**: "Each lesson makes the next article faster", not "The process".
- **Very few words**: a step is an emoji and one to three words. The rest goes in the caption.
- **The shape matches the idea**: a loop is a ring, its last arrow back at the first step. A
  sequence is a line, a choice is a fork, a before and after is two sides.
- **One style for all the pictures you make.** It may follow the fonts, colours and cards of a
  diagram from a repo. That diagram itself never changes.
- **For a phone first**: about 1080 px wide, and taller than wide when the content allows. Text is
  34 px or more, and the title much larger, so it still reads at 360 px wide.
- **Colour never carries the meaning alone**: the emoji and its label do. **Measure the contrast**,
  against the colour behind:
  `node ${CLAUDE_SKILL_DIR}/scripts/contrast.mjs text:#16181d:#ffffff graphic:#6f7684:#f7f5f0`. Text
  needs 4.5:1; large text and graphics such as arrows need 3:1.
- **The caption is article text**, under the picture and never inside it. The alt text says what
  happens in the picture: "A baker tastes the dough while forty tins wait", not "A drawing of a
  baker".
- **The cover's caption holds only the photo credit.** The subtitle goes under the title.
- **A picture of a story may be funny.** Stickmen are fine.

Then, for each one:

1. Is it the article's main picture? [Build the watermark in](#the-main-pictures-watermark).
2. Save the SVG in the article's `sources/` folder and the PNG in `assets/`. **Publish only the
   PNG**: each reader's system draws the emoji of an SVG in its own way.
3. **Look at the PNG at full size and at 360 px wide.** Fix text that overlaps, is cut or is too
   small, lines that touch text, and arrow tips that miss their target. Look again, and never use
   one you have not seen.
4. Upload the PNG by the connector's guide, into its place in **workbook section 4**, with its
   caption. Then [generate the Draft tab](draft.md#generate-the-draft-tab).

## The main picture's watermark

**Only the main picture, the article's own theory diagram, has one**: a huge, upright, very pale
GitHub logo behind the drawing, filled with rows of the person's tiny login like the microprinting
of a banknote, and a signature at the bottom right. The login is on the blueprint's "Pictures
signed" line. None there? Ask once, and write it there.

1. Print both parts for the drawing. The logo is a little wider than the drawing, centred on it, and
   stays clear of the title:

   ```sh
   node ${CLAUDE_SKILL_DIR}/scripts/watermark.mjs --login <login> --logo <x>,<y>,<diameter> --sign <right>,<y> --background <#colour>
   ```

2. Put them in the SVG in this order: **cards, watermark, box outlines, arrows, words**, and the
   signature last.
3. **Give every word a clear margin** in the colour behind it, so that the tiny text never touches a
   letter:
   `style="paint-order:stroke;stroke:<colour behind>;stroke-width:14px;stroke-linejoin:round"`.
4. Look at it: at 360 px wide, every word reads as before, and the logo is only a soft texture.

**A finished PNG with no source?** Only then, sign a copy:
`node ${CLAUDE_SKILL_DIR}/scripts/watermark.mjs <source.png> <signed.png> --login <login>`. Keep the
clean one in `sources/`.

**Say what it does**: it makes the name harder to remove, never impossible. Never publish what is in
`sources/`. In a public repo anyone can open it: say so, and offer to leave it out of git.

## Without a terminal

Draw it in workbook section 4 by the connector's guide on diagrams or charts, with the same rules
where the tool allows, and look at it. Not possible? Keep the placeholder, and say what is missing.

Write `To sign` beside the main picture in section 4, and say: "The watermark is added in Claude
Code, at the next sync."
