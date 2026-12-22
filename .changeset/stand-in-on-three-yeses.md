---
"@arnaud-zg/plugin-arnaud-zg": minor
---

`testing-trophy` uses a stand-in, such as an in-memory database, only when it keeps the same
contract, both versions are tested, and the change does not touch what it replaces. Otherwise it
tests on the real one.
