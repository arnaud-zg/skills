---
"@arnaud-zg/plugin-arnaud-zg": patch
---

stack-and-ship's GitHub adapter says how to merge a registered stack: one `merge-async` call on the
top PR, since GitHub's plain merge endpoint refuses a stacked PR with a 403.
