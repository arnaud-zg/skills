# 📖 Reference

[📚 Docs home](../../../../docs/README.md) › [🔍 glance-audit](README.md) ›
[🚀 Tutorial](tutorial.md) · [🛠️ How-to](how-to.md) · **📖 Reference** ·
[💡 Explanation](explanation.md)

**Every rule the check holds, in one page.** 3 good · 3 to ask · 4 sentences · 4-word quotes.

## Result fields

| Field       | Limit                                                                                 |
| ----------- | ------------------------------------------------------------------------------------- |
| `subject`   | as the source names it                                                                |
| `verdict`   | one line, answer first                                                                |
| `good`      | 3 at most                                                                             |
| `findings`  | `{title, severity, evidence, tests, kept}`, plus `lno` when kept, `tag` when left out |
| `comments`  | `{type, group, lno, quote, text, confidence}`, plus `after` for a Suggest             |
| `questions` | `{asked, answer}`, both filled                                                        |
| `sources`   | `read` (list), `notRead` (list, `[]` when nothing), `notTested` (text)                |

Severity is `critical`, `medium` or `low`. A tag is `already raised` or `can wait`. `lno` is
`leverage`, `neutral` or `overhead`: what the fix gives back. In each group, leverage comes first.

## Keep rule

Every critical point that passed `real`, `not covered` and `not raised` is kept. With none critical,
the single most severe is kept, two only when equally severe. A kept point is never less severe than
one left out.

## Comments

| Group         | Types              | Limit                               |
| ------------- | ------------------ | ----------------------------------- |
| `post first`  | Challenge, Suggest | one Challenge, one Suggest per kept |
| `good to ask` | Challenge, Ask     | 3 at most                           |
| `reply`       | Reply              | one per entry in `questions`        |
| `more`        | Ask                | none                                |

| Part           | Rule                                                                                    |
| -------------- | --------------------------------------------------------------------------------------- |
| `quote`        | copied exactly (only spacing may differ), 4 words or 20 characters at least, found once |
| Challenge, Ask | three lines, `Problem:`, `Proposal:` and `Example:`, two sentences at most each         |
| Suggest, Reply | 4 sentences at most                                                                     |

## Check

`node scripts/check-audit.mjs <audit.json> <source.txt>`: exit 0 `AUDIT OK`, 1 on anything to fix
(an unreadable file or bad JSON is one), 2 when a path is missing. Every problem prints its field,
the problem and the fix.

When plain-language is installed beside it, an audit that holds also prints one `plain:` line per
note. It checks the verdict and the good points at `standard` level, the comments at `light`. A note
never changes the exit code. Without plain-language, it prints
`plain-language not installed, style not checked`.

## Files

| File                                                                           | Role                              |
| ------------------------------------------------------------------------------ | --------------------------------- |
| [`SKILL.md`](../../skills/glance-audit/SKILL.md)                               | the entry Claude reads            |
| [`domain/lenses.md`](../../skills/glance-audit/domain/lenses.md)               | 7 lenses, 3 tests, severity, keep |
| [`domain/result.md`](../../skills/glance-audit/domain/result.md)               | the result's shape and comments   |
| [`domain/example.md`](../../skills/glance-audit/domain/example.md)             | a whole result that passes        |
| [`scripts/check-audit.mjs`](../../skills/glance-audit/scripts/check-audit.mjs) | the rules as code, 64 tests       |

## Example

[`examples/glance-audit/audit.json`](../../examples/glance-audit/audit.json): an audit the check
passes against [its source](../../examples/glance-audit/source.txt).
[`examples.integration.test.ts`](../../examples/examples.integration.test.ts) runs it.
