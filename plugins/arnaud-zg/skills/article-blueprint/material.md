# The material tab

**Claude's working material has its own tab, 📦 Material for Claude, so that a chapter shows only
what the person must do.** It is the last tab under Workbook. It is no chapter: no navigation bar
names it, nor does the table of chapters. The dashboard names it in its last line.

## Its layout

1. The title, then one line: "You have nothing to do here."
2. A table of contents: an empty code block whose language is `toc`. The doc fills it.
3. The [game plan](template-plan.md), then [sections 6, 7 and 8](template-notes.md), with their
   headings as in the template.

**Use real headings, never bold labels**, so that the table of contents lists them. In the linking
text, `###` is a section of the article and `####` a part of it. Each one names what comes just
before its text:

```markdown
### The last train · after Quest 2

#### The cold bench · after the timetable
```

In the Draft, the heading is only what stands before the " · ".

**No status here**: the dashboard holds it. Two lines stay: "Continue from anywhere", and "Saved in
the articles repo", which [the sync](save.md) reads.

**Set the width of each table's columns**, by the connector's guide: narrow for the state and the
time, wide for the text.

## When it is saved

`snapshot.mjs` drops the title, the "nothing to do" line and the contents, which would mark all that
follows as material. Saved by another way? Drop the three yourself.
