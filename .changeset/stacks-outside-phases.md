---
"@arnaud-zg/plugin-arnaud-zg": minor
---

stack-and-ship registers a stack for every PR based on another branch, in a phase or not, and
`check-pr.mjs --base` reminds it. A registered stack merges in one call on its top PR, so no branch
needs `main` merged in after a squash. A repository with no project adapter takes its commands from
its own files, and `check-pr.mjs` checks it with the defaults instead of stopping.
