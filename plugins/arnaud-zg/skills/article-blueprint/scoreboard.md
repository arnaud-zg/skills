# The scoreboard

**Two big coloured boxes at the top of the workbook: the quest grade and the article's progress.**
They say where things stand before a word is read. It is a drawing (a widget) because a table cell
in a Claude Doc holds no heading, so its numbers stay small.

## Values

| Value            | Is                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------- |
| `__GRADE__`      | the average grade of the person's own answers, to one decimal. 0 before the exam      |
| `__GRADE_TEXT__` | that grade and `/10`, or `–` before the exam                                          |
| `__TONE__`       | `status-critical` (red) under 8, `status-good` (green) from 8, `axis` before the exam |
| `__NOTE__`       | `Not good enough yet: 2 of 11 boxes pass`, `All 11 boxes pass`, or `Not graded yet`   |
| `__DONE__`       | the steps that are Done                                                               |
| `__STEPS__`      | the steps of the game plan                                                            |
| `__PERCENT__`    | done steps out of all steps, rounded                                                  |

A box passes when its grade is 8 or more, or when its correction is OK.

**With a terminal**, let the scripts count. `snapshot.mjs <export> --doc <link>` ends on a
`Scoreboard:` line; give what follows it to this one, which prints the code:

```sh
node ${CLAUDE_SKILL_DIR}/scripts/scoreboard.mjs --grade 5.1 --pass 2/11 --done 4/10
```

Without one, replace each value by hand in the code below.

## Place it and keep it true

1. Read the connector's guide on diagrams first. Create the widget with the code, and embed it right
   under the status line.
2. Look at a screenshot of it once.
3. **After each exam round and each step done**, find the widget by its embed, replace its whole
   code and publish it. It never updates by itself.

## Code

```text
export default () => {
  const grade = __GRADE__, done = __DONE__, steps = __STEPS__;
  const bw = 356, bh = 224, y0 = 12, xa = 12, xb = 392, pad = 28, inner = bw - 2 * pad, barY = y0 + 140;
  const tone = 'var(--cds-chart-__TONE__)', blue = 'var(--cds-chart-categorical-1)', ink = 'var(--cds-text-primary)';
  const seg = (inner - (steps - 1) * 6) / steps, passX = xa + pad + inner * 0.8;
  return <svg viewBox='0 0 760 248' role='img' aria-label='Quest grade __GRADE_TEXT__, article progress __PERCENT__%' fontSize='14'>
    <g data-claude-anchor='quest-grade'>
      <rect x={xa} y={y0} width={bw} height={bh} rx='12' fill={tone} fillOpacity='0.16' stroke={tone} strokeWidth='2'/>
      <text data-claude-text-id='grade-name' x={xa + pad} y={y0 + 38} fontSize='17' fontWeight='600' fill={ink}>Quest grade</text>
      <text data-claude-text-id='grade-value' x={xa + pad} y={y0 + 108} fontSize='64' fontWeight='700' fill={ink}>__GRADE_TEXT__</text>
      <rect x={xa + pad} y={barY} width={inner} height='16' rx='8' fill={tone} fillOpacity='0.2'/>
      <rect x={xa + pad} y={barY} width={inner * grade / 10} height='16' rx='8' fill={tone}/>
      <line x1={passX} x2={passX} y1={barY - 6} y2={barY + 22} stroke={ink} strokeWidth='2.5'/>
      <text data-claude-text-id='grade-pass' x={passX} y={barY - 12} textAnchor='middle' fontSize='13' fontWeight='600' fill={ink}>pass: 8</text>
      <text data-claude-text-id='grade-note' x={xa + pad} y={y0 + 198} fill={ink}>__NOTE__</text>
    </g>
    <g data-claude-anchor='article-progress'>
      <rect x={xb} y={y0} width={bw} height={bh} rx='12' fill={blue} fillOpacity='0.16' stroke={blue} strokeWidth='2'/>
      <text data-claude-text-id='progress-name' x={xb + pad} y={y0 + 38} fontSize='17' fontWeight='600' fill={ink}>Article progress</text>
      <text data-claude-text-id='progress-value' x={xb + pad} y={y0 + 108} fontSize='64' fontWeight='700' fill={ink}>__PERCENT__%</text>
      {Array.from({length: steps}, (_, i) => <rect key={i} x={xb + pad + i * (seg + 6)} y={barY} width={seg} height='16' rx='4' fill={blue} fillOpacity={i < done ? 1 : 0.2}/>)}
      <text data-claude-text-id='progress-note' x={xb + pad} y={y0 + 198} fill={ink}>__DONE__ of __STEPS__ steps done</text>
    </g>
  </svg>;
};
```
