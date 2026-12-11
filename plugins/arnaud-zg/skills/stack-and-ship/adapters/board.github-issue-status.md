---
fulfils: board
delivers: an issue with its GitHub issue status set, and its PR on the project with the estimate
takes:
  owner, status ids, the label for Waiting, project number and id, estimate field (from the project
  adapter's Board section)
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

Waiting has no issue status: keep the issue at In review and add the Board section's label
(`gh issue edit <issue> --add-label <label>`), then remove it once the person has configured it.

The estimate stays on the project, on the PR:

```sh
ITEM=$(gh project item-add <number> --owner <owner> --url <pr-url> --format json --jq .id)
gh project item-edit --id "$ITEM" --project-id <project id> \
  --field-id <estimate field> --number <points>
```

To read the status ids once for a new project adapter:

```sh
gh api graphql -f query='{ organization(login: "<owner>") {
  planningStatuses(first: 20) { nodes { id name } } } }' \
  --jq '.data.organization.planningStatuses.nodes[] | "\(.id) \(.name)"'
```
