# Ports

**The six steps are the skill's. What must stay is the project's to say.** With no constraints, the
skill runs as it is.

| Port          | How many  | Receives                    | Delivers                            | Never        | Default |
| ------------- | --------- | --------------------------- | ----------------------------------- | ------------ | ------- |
| `constraints` | any count | the target and its elements | what must stay, and who can lift it | drops a step | none    |

A project drops `constraints.<name>.md` in `.agents/adapters/radical-simplify/` at its root, or the
person names a file in the request. It opens with `fulfils: constraints` and holds one table:

| Column | Holds                                                                              |
| ------ | ---------------------------------------------------------------------------------- |
| Stays  | the element or rule, in the project's words                                        |
| Owner  | who can lift it, as an `@` handle: a person (`@dana`) or a team (`@acme/payments`) |
| Rule   | the page that states it, linked, never copied                                      |

It may add a section named **After approval**: the skill or command that makes the change.

A constraint the person states in the request counts the same. How a drop-in is found and trusted is
the [shared contract](../../hexagonal-architecture/domain/contract.md#drop-in-the-project-adds), if
installed.
