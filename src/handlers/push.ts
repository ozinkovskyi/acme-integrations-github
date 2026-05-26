import type { EmitterWebhookEvent } from "@octokit/webhooks";

/**
 * Push to main → trigger any `on_push` workflows defined in
 * `.acme/workflows.yml`. We don't post check runs on push events
 * (those are pull_request-flow concept); a separate "deployment"
 * notification flow could be added here.
 */
export async function onPush(event: EmitterWebhookEvent<"push">): Promise<void> {
  const { ref, repository, installation } = event.payload;
  if (!installation) return;

  // Only care about pushes to default branch.
  const defaultRef = `refs/heads/${repository.default_branch}`;
  if (ref !== defaultRef) return;

  // Real impl loads .acme/workflows.yml at HEAD and fires `on_push` workflows.
  // Stub for now.
}
