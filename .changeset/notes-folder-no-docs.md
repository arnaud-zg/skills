---
"@arnaud-zg/plugin-arnaud-zg": patch
---

doc-compass no longer checks a default `docs/` folder that has no `README.md`, such as a folder of
notes. It says there is nothing to check and exits 2, instead of reporting findings on pages that
are not docs. A folder named on the command line or in `doc-compass.json` is checked as before.
