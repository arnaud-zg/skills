# The project board

**Every issue and PR is on the board with a status and an estimate.** The `board` port puts an item
there and sets its fields; the project adapter's Board section holds the board's ids and status
names. With no board bound, this page is skipped and the step says so.

The Board section may pick the adapter: `Adapter: github-issue-status`
([board.github-issue-status.md](../adapters/board.github-issue-status.md)) replaces the default, as
`--bind` would.

| When                                      | Move                                                                  |
| ----------------------------------------- | --------------------------------------------------------------------- |
| work on an issue starts                   | the issue to In progress                                              |
| its PR is open                            | the PR on the board with the issue's estimate, the issue to In review |
| it is done but a person must configure it | the issue to Waiting, with a comment naming what to do                |

Labels: only those the adapter's Conventions name; none named, none applied. Never apply a review
label yourself: it records a human review.
