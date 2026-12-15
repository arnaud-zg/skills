---
fulfils: subject
---

# subject · code

**Code is what the next reader must hold in mind.**

- **Read**: the files named, who calls them, and their tests.
- **Count**: files, layers a call crosses, settings, branches, and public functions.
- **Cycle time**: how long a change takes to reach its user, when a build, a review or a release
  shows it.
- **Reasons**: comments, tests, decision records, then the commit that added it
  (`git log -S "<name>"`).

An interface with one implementation and no second in view is a step to challenge. **It stays when
it stands before something slow or varying**: a database, the network, the clock, money, a model.
That is a boundary, not a layer. More signs:
[the port smells](../../hexagonal-architecture/domain/smells.md), if installed.

Code no one calls here may be called elsewhere: look for an export, a route, a job or a config that
names it.
