# Installation

## For end users

1. Visit https://app.acmeworkflow.example/integrations/github
2. Click **Install**
3. Choose the org and repositories to give the app access to (per-repo OR all-repos)
4. Approve the permissions — see [permissions.md](./permissions.md)

The app appears as `acmeworkflow[bot]` in your repos.

## Verifying

In any PR comment in a repo where the app is installed:

```
/acme run wf_demo_workflow
```

A reply should appear within ~5 seconds confirming the trigger + posting a check run on the PR's head commit.

## `.acme/workflows.yml` config (optional)

To auto-trigger workflows on PR/push events, add this file to your repo:

```yaml
on_pull_request:
  - workflow_id: wf_lint_check
  - workflow_id: wf_security_scan

on_push:
  - workflow_id: wf_deploy_staging
    branches: [main]
```

The app reads this file at the head of every push/PR. Validation rules:
- `workflow_id` must exist in your Acme account
- `branches` filter only applies to `on_push`
- Unknown keys produce a warning comment but don't block

## Uninstall

GitHub org settings → **Integrations** → **GitHub Apps** → **Acme Workflow** → **Uninstall**.

This revokes all installation tokens. Our internal record of the installation is removed within 24h by the cleanup cron.

## Forking the .acme/workflows.yml format

The schema is documented under JSON-schema at https://acmeworkflow.example/schemas/workflows-yml.json. We validate uploads against it; invalid configs produce a PR comment instead of silently dropping events.
