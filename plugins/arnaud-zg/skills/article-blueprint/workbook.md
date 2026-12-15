# The workbook

**One Claude Doc the person can finish alone, in this order.** Use their words from the interview,
and leave every box and paste zone empty.

1. **Plan**: the steps, each with a time that fits the time box and a "done when".
2. **Blueprint**: title, platform, audience, length, voice, and the order of the sections.
3. **What you said**: their own words, sorted by section.
4. **Writing quests**: one for each key sentence or passage they must write.
5. **Visuals**: for each one, what it shows, its format, and the platform's limits.
6. **Measurement prompts**: one for each number the article needs.
7. **To verify**: every claim still labelled an estimate, an impression or a Claude suggestion.

## A writing quest

```markdown
### Quest <n>: <the passage to write>

- **Raw material**: <their words from the interview>
- **Mission**: <what the passage must do for the reader>
- **Constraint**: <one limit, such as "3 sentences, no jargon">
- **Timer**: <minutes>
- **Pass bar**: <what the exam checks, answerable by yes or no>

**Your answer**:
```

## A measurement prompt

The person runs it where the data lives, and pastes the result back.

```markdown
### Measure <n>: <the question the number answers>

- **Prompt**: <what to count, from which data, over which period, what to leave out for privacy, and
  to say "not measured" rather than guess>
- **Output**: only JSON in this shape: <the exact fields, with the source and the period>
- **Shown as**: <the table or chart>
- **Pass bar**: <valid JSON, every field filled or "not measured">

**Paste here**:
```
