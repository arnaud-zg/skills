# Retro

Gather and Rank run once. Trim, Check and Book run once per fix, top of the ranking first, so each
fix stacks on the one booked before it.

## 1. Gather

1. List the skills the session fired, or only those named as arguments. The retro is one of them
   when the person later found what an earlier retro booked as 0 findings or dropped.
2. Read each bound `feedback` adapter and write one line per friction. An adapter with nothing to
   read writes `<adapter>: nothing recorded`, which is not a zero.

   ```text
   FINDING <skill> | slow, wrong or expensive | <evidence> | <adapter>
   ```

3. Run `node ${CLAUDE_SKILL_DIR}/scripts/weight.mjs <skills-folder>` once. Every `REPEAT` line
   naming a listed skill is an `expensive` finding, its lines the evidence. A size alone is not.
4. Merge findings with one cause into one.

Nothing left: report `RETRO 0 findings` and stop.

## 2. Rank

Tag each finding by what its fix saves later sessions, then rank **L**, **N**, **O**:

- **L**, leverage: every session, or every one that fires the skill. A `wrong` finding is here when
  it can happen again: each one costs a rerun.
- **N**, neutral: only the sessions that read one page or run one step.
- **O**, overhead: less than the review of its pull request costs. Drop it, and say so.

Within a tag, `wrong` first, then by how often the cost is paid at the rates in rule 4; a slow step
is paid each time it runs. Ties go to the finding with more evidence. Write the ranked list down
before trimming anything.

Each fix touches one skill, with one exception: a repeat across skills is fixed in both.

## 3. Trim

1. Take the fix's worktree from the `stack` adapter, and run `weight.mjs` on the skills folder
   inside it. That output is the before.
2. Make the smallest change that removes the friction.
3. When a script, a type or a lint rule can catch a `wrong` finding, write that check instead of a
   sentence.
4. Text said twice: keep it in the one page whose reader needs it, and point the others there.
5. A description says what the skill does, then "Use when" and the words a person types.
6. A changed script gets its test changed in the same fix.

## 4. Check

1. Run the `shape` adapter on each changed skill in the fix's worktree. A fix that fails is mended
   or dropped, never booked failing.
2. Run `weight.mjs` again on the skills folder inside the fix's worktree. That output is the after;
   copy the before and after of every part the fix touched.
3. Drop a fix that makes a description or an entry heavier, unless a `wrong` finding is behind it.

## 5. Book

Hand the fix to the `stack` adapter: one draft pull request, its body the findings with their
evidence and the before and after. Write the body and each report line at standard level, by
[plain-language](../../plain-language/SKILL.md) if installed. Then take the next fix back to Trim.
After the last, report:

```text
RETRO   <n> findings, <m> booked, <k> dropped
BOOKED  <L or N> <pull request> <skill> <one line> <before -> after>
DROPPED <skill> <why>
```

A `glance-first` skill, when installed, can present the report.
