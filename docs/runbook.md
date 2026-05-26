# Runbook

## Common incidents

### Check runs stuck `in_progress`

**Symptom**: a check run started but never updated to success/failure.

**Cause**: the corresponding workflow run completed in acme-workflows-engine but the status didn't propagate back here.

**Response**:
1. Find the `external_id` on the stuck check run — that's the Acme run id.
2. Check the run's status via the dashboard or `acme workflows get-run <run-id>`.
3. If it's already `succeeded`/`failed`, the propagation step missed. Manually call our `POST /internal/sync-check-run` endpoint OR wait for the every-15-min reconciler to pick it up.

### Webhook signature failures

**Symptom**: GitHub dashboard → app → "Recent Deliveries" shows 401 responses from us.

**Causes**:
- `GITHUB_WEBHOOK_SECRET` mismatch (our value vs. GitHub's). Common after a secret rotation.
- Adversarial replay.

**Response**:
1. Confirm `GITHUB_WEBHOOK_SECRET` env matches the value in the app's settings.
2. If correct, check our logs for the specific failing delivery id — replay it from the GitHub dashboard.

### Rate limit hit on Octokit calls

GitHub's REST API rate limit for GitHub Apps is 5000 req/hour per installation. We're well under this in normal operation, but a flood of PR events on a monorepo can spike it.

**Symptom**: Octokit calls return 403 with `X-RateLimit-Remaining: 0`.

**Response**:
1. Check the affected installation in the logs.
2. Throttle our own outbound by checking `X-RateLimit-Remaining` before each call (the Octokit wrapper handles this automatically via `@octokit/plugin-throttling` — verify it's installed).
3. If a specific repo is producing many events, consider adding it to the `noisy_repos` deny-list (env var `NOISY_REPOS`).

## SLO

- 99% of webhooks acked within 1s.
- 99% of `/acme run` PR comments produce a confirmation reply within 5s.
- 99.5% of check runs reach a terminal state within 1h of trigger.
