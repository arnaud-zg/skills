# Workbook excerpt: why a slow test suite costs more than time

One quest and one measurement, from an invented interview.

### Quest 1: the opening

- **Raw material**: "I pushed, went for coffee, came back, and it was red because of a typo."
- **Mission**: make the reader remember their own wasted wait.
- **Constraint**: 3 sentences, no jargon.
- **Timer**: 10 minutes
- **Pass bar**: it names one real moment, and what the wait cost.

**Your answer**:

### Measure 1: how long does a failed run make us wait?

- **Prompt**: From the CI runs of the last 30 days, give the median duration of failed runs. Leave
  out names and branch names. Write "not measured" for anything you cannot read. Never guess.
- **Output**: only JSON in this shape:
  `{ "median_minutes": 0, "runs": 0, "period": "", "source": "" }`
- **Shown as**: one number in the text.
- **Pass bar**: valid JSON, every field filled or "not measured".

**Paste here**:
