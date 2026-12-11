# The project board

**Every issue is on the board with a status and an estimate; a PR never is.** The `board` port puts
an item there and sets its fields; the project adapter's Board section holds the board's ids and
status names. With no board bound, this page is skipped and the step says so.

The Board section may pick the adapter: `Adapter: github-issue-status` replaces the default, as
`--bind` would.

| When                                      | Move                                                   |
| ----------------------------------------- | ------------------------------------------------------ |
| work on an issue starts                   | the issue to In progress                               |
| its PR is open                            | the issue to In review, its estimate set               |
| it is done but a person must configure it | the issue to Waiting, with a comment naming what to do |

Labels: only those the adapter's Conventions name; none named, none applied. Never apply a review
label yourself: it records a human review.
