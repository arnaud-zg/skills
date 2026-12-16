# The material tab

**Claude's working material has its own tab, 📦 Material for Claude, so that a chapter shows only
what the person must do.** It is the last tab under Workbook. It is no chapter: no navigation bar
names it, nor does the table of chapters. The dashboard names it in its last line.

## Its layout

1. The title, then one line: "You have nothing to do here."
2. A table of contents: an empty code block whose language is `toc`. The doc fills it.
3. The game plan, then sections 6, 7 and 8, with their headings as in [template.md](template.md).

**Use real headings, never bold labels**, so that the table of contents lists them. In the linking
text, `###` is a section of the article and `####` a part of it. Each one names what comes just
before its text:

```markdown
### The last train · after Quest 2

#### The cold bench · after the timetable
```

In the Draft, the heading is only what stands before the " · ".

**No status here**: the dashboard holds it, and a copy gets stale. Remove a line such as "Steps 1 to
7 are done", or a link to what is next. Two lines stay: "Continue from anywhere", and "Saved in the
articles repo", which [the sync](save.md) reads.

**Set the width of each table's columns**, by the connector's guide: narrow for the state and the
time, wide for the text.

## A review and the material share a tab

Text cannot move between tabs, and typing it again can lose some. So leave the material where it is,
rename that tab and give it the layout above. Make a new tab for the chapter. Then point every bar,
the dashboard and the table to the new tab.

## When it is saved

On export, the table of contents becomes a list of links, and the title would mark all that follows
as material. `snapshot.mjs` drops the title, the "nothing to do" line and the contents. Saved by
another way? Drop the three yourself.
