---
"@arnaud-zg/plugin-arnaud-zg": minor
---

usage-runway is removed.

Why it is no longer needed:

- Claude Code now stops when a usage limit lands, knows when that limit resets, and resumes the work
  by itself once it has. Waiting out a reset was the half of the skill a caller relied on most, and
  the host now does it.
- The other half, a GO or PARK before work starts, could not see a limit coming. The skill dropped
  its token ceiling after the ones it derived from three limit hits spread elevenfold (8.7M, 5.3M,
  about 804k), so its verdict came from the clock alone: a window with hours left and almost no
  credit still said GO.
- When it did say PARK on the clock alone, it was wrong to. A reset brings more credit, so a job
  that runs across one is fine. Never Be Late's production line parked a night run twice for over
  two hours with no limit hit, and had to add an adapter that turns those PARKs back into GO.

What to do instead: nothing to migrate. Callers that ran it when installed (skill-retro, Never Be
Late's production line, Kipik Academy's audit-and-conquer) already go on without it. Keep the one
rule it made followable: a limit may land between units of work, never inside one, so split long
work into units that each leave the repo in a good state.
