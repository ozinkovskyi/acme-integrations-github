# acme-integrations-github

GitHub App for the Acme Workflow platform. Posts workflow-run status as PR check runs, lets users trigger workflows via PR comments, and syncs workflow definitions from `acme-workflows-engine` to GitHub Actions where applicable.

## Capabilities

- **PR check runs** — every workflow triggered from a PR posts a check run that updates as the run progresses (queued → in_progress → success/failure)
- **PR comment commands** — `/acme run <workflow-id>` in a PR comment triggers a workflow
- **Status-on-merge** — when a workflow's source repo is merged to main, the status flows back as a "Required Check"

## Architecture

```
GitHub  ──webhook──►  acme-integrations-github  ──HTTP──► acme-api-gateway
        ──Octokit──◄                            ──HTTP──► acme-auth-svc (verify GH user)
```

## Quickstart

```bash
pnpm install
pnpm dev    # http://localhost:3011
```

Required env:
- `GITHUB_APP_ID`
- `GITHUB_APP_PRIVATE_KEY` (PEM)
- `GITHUB_WEBHOOK_SECRET`
- `ACME_BASE_URL`

## Docs

- [Installation](./docs/installation.md) — adding the GitHub App to your org
- [Permissions](./docs/permissions.md) — required GitHub permissions
- [Runbook](./docs/runbook.md)

Full platform docs: [acme-docs](https://github.com/ozinkovskyi/acme-docs)
