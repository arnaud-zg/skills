# Ports

**The six steps are the skill's. How a target is read, and what must stay in it, are questions an
adapter answers.** Every run works with no adapter given.

| Port          | How many  | Receives                    | Delivers                                                     | Never            | Default                                   |
| ------------- | --------- | --------------------------- | ------------------------------------------------------------ | ---------------- | ----------------------------------------- |
| `subject`     | one       | the target                  | how to read it, what to count, where its reasons are written | edits the target | [process](../adapters/subject.process.md) |
| `constraints` | any count | the target and its elements | what must stay, who owns it, the check that proves it        | drops a step     | none                                      |

## Pick the subject

| The target is                                           | Adapter                                           |
| ------------------------------------------------------- | ------------------------------------------------- |
| a described process, a doc, a product, or anything else | [subject.process](../adapters/subject.process.md) |
| a screen, a form, an onboarding                         | [subject.screen](../adapters/subject.screen.md)   |
| the shape of code: modules, layers, config, a script    | [subject.code](../adapters/subject.code.md)       |

A component file is a `screen` when the request is about what the user sees, and `code` when it is
about how it is built. If that is unclear, take `screen` and say so.

## Protect what must stay

A project drops `constraints.<name>.md` in `.agents/adapters/radical-simplify/` at its root, or the
person names a file in the request. It holds one table:

| Column | Holds                                                                         |
| ------ | ----------------------------------------------------------------------------- |
| Stays  | the element or rule, in the project's words                                   |
| Owner  | the person who can lift it, by name. A team alone counts as "owner not named" |
| Rule   | the page that states it, linked, never copied                                 |
| Check  | the command that fails when it is broken, or "read by hand"                   |

It may add a section named **After approval**: the skill or command that makes the change.

A constraint the person states in the request counts the same, with the person as its owner.

How a drop-in is found, trusted and ranked is the
[shared contract](../../hexagonal-architecture/domain/contract.md#drop-in-the-project-adds), if
installed.
