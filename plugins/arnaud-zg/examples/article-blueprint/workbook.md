# Workbook excerpt: why a slow test suite costs more than time

One quest and one prompt, from an invented interview.

### Quest 1: the opening (10 min)

- **Raw material:** "I pushed, went for coffee, came back, and it was red because of a typo."
- **Mission:** make the reader remember their own wasted wait.
- **Constraint:** 3 sentences, no jargon.
- **Win:** the reader winces, then nods.

**Your answer.** Pass bar: it names one real moment, and what the wait cost.

> Write here.

**Next:** [Prompt A](#prompt-a-how-long-does-a-failed-run-make-us-wait)

### Prompt A: how long does a failed run make us wait?

```text
From the CI runs of the last 30 days, give the median duration of failed runs.
Leave out names and branch names. Write "not measured" rather than guess.

Output ONLY this JSON:
{ "median_minutes": 0, "runs": 0, "period": "", "source": "" }
```

**Shown as:** one number in the text. Pass bar: valid JSON, every field filled or "not measured".

**Paste zone: Prompt A output (JSON)**

> Paste here.

**Next:** say to Claude: `Grade my workbook`
