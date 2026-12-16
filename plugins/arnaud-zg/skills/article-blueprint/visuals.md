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

You cannot open the repo? Ask for the picture. A private repo is named only with their yes.

## A picture you make

Use the `glance-first` and `impeccable` skills if they are installed. These rules hold without them.

- **The title is the answer**: "Each lesson makes the next article faster", not "The process".
- **Very few words**: a step is an emoji and one to three words. The rest goes in the caption.
- **The shape matches the idea**: a loop is a ring, its last arrow back at the first step. A
  sequence is a line, a choice is a fork, a before and after is two sides.
- **One style for all the pictures you make.** It may follow the fonts, colours and cards of a
  diagram from a repo. That diagram itself never changes.
- **For a phone first**: about 1080 px wide, and taller than wide when the content allows. Text is
  34 px or more, and the title much larger, so it still reads at 360 px wide.
- **Colour never carries the meaning alone**: the emoji and its label do.
- **The caption is article text**, under the picture and never inside it. The alt text says what the
  picture shows.

Then, for each one:

1. Save an SVG and a PNG in the article's `assets/` folder. **Publish the PNG, never the SVG**: each
   reader's system draws the emoji of an SVG in its own way.
2. **Look at the PNG at full size and at 360 px wide.** Fix text that overlaps, is cut or is too
   small, lines that touch text, and arrow tips that miss their target. Look again, and never use
   one you have not seen.
3. Upload the PNG by the connector's guide, into its place in **workbook section 4**, with its
   caption. Then [generate the Draft tab](draft.md#generate-the-draft-tab).

**Without a terminal**, draw it in workbook section 4 by the connector's guide on diagrams or
charts, with the same rules where the tool allows, and look at it. Not possible? Keep the
placeholder, and say what is missing.
