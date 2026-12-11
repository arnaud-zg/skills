---
fulfils: board
delivers: an issue with its GitHub issue status set, and on the project with its estimate
takes:
  owner, status ids, project number and id, the status field and its Waiting option, estimate field
  (from the project adapter's Board section)
binds: the GitHub CLI, gh api graphql, gh project
---

# board: GitHub issue status

The status lives on the issue itself (the pill at the top of an issue), one set per organization.
Closing statuses close the issue, so the step never closes it by hand. Every id comes from the
project adapter's Board section, never from memory.

```sh
ISSUE=$(gh issue view <issue> --json id --jq .id)
gh api graphql -f issue="$ISSUE" -f status=<status id> -f query='
  mutation($issue: ID!, $status: ID!) {
    setIssueStatus(input: { issueId: $issue, statusId: $status }) { issue { number } }
  }'
```

Waiting has no issue status: keep the issue at In review and set the Waiting option of the project's
status field on its item, a side state the issue status lacks.

```sh
ITEM=$(gh project item-add <number> --owner <owner> --url <issue-url> --format json --jq .id)
gh project item-edit --id "$ITEM" --project-id <project id> \
  --field-id <status field> --single-select-option-id <waiting id>
```

The estimate goes on the issue's project item; a PR never goes on the project:

```sh
ITEM=$(gh project item-add <number> --owner <owner> --url <issue-url> --format json --jq .id)
gh project item-edit --id "$ITEM" --project-id <project id> \
  --field-id <estimate field> --number <points>
```

To read the status ids once for a new project adapter:

```sh
gh api graphql -f query='{ organization(login: "<owner>") {
  planningStatuses(first: 20) { nodes { id name } } } }' \
  --jq '.data.organization.planningStatuses.nodes[] | "\(.id) \(.name)"'
```
