# Permissions

## What we ask for

| Permission | Why |
|---|---|
| `checks: write` | Post check runs that show workflow status on PR commits |
| `contents: read` | Read `.acme/workflows.yml` from your repos |
| `issues: write` | Reply to `/acme run` comments with confirmation |
| `metadata: read` | Standard for any GitHub App |
| `pull_requests: write` | Post PR comments; update PR status |
| `statuses: write` | Optional fallback to commit statuses (legacy clients) |

## Webhook subscriptions

| Event | Purpose |
|---|---|
| `issue_comment` | Detect `/acme run` commands in PR comments |
| `pull_request` | Trigger `on_pull_request` workflows from `.acme/workflows.yml` |
| `pull_request_review` | (future) trigger workflows on approval |
| `check_run` | React to "Re-run" clicks on existing check runs |
| `check_suite` | (future) coordinate when multiple workflows run on the same suite |
| `push` | Trigger `on_push` workflows |

## What we don't ask for

- `contents: write` — we never push to your repos
- `administration` — no org/repo admin access
- `members` — no membership read
- `workflows` — we don't modify GitHub Actions workflows; we have our own engine

## Data we store

- Org/repo → Acme account mapping (one row per installation)
- Installation id (used to mint short-lived tokens via `@octokit/app`)

## Data we don't store

- Repository content
- PR diffs or commit content
- Webhook bodies (processed in-memory, discarded)

## Secret handling

Our `GITHUB_WEBHOOK_SECRET` is shared between GitHub and us — both sides HMAC the webhook body with it. We verify the `X-Hub-Signature-256` header via `@octokit/webhooks` (constant-time compare under the hood).

Our `GITHUB_APP_PRIVATE_KEY` (PEM) is stored in our secret manager and rotated quarterly. It's used to mint JWTs that we exchange for short-lived installation tokens.
