import type { EmitterWebhookEvent } from "@octokit/webhooks";
import { acmeClient } from "../lib/acme-client.js";

/**
 * When a user clicks "Re-run" on a check run, trigger a new Acme run
 * and chain the check_run.external_id to the new run id.
 */
export async function onCheckRun(
  event: EmitterWebhookEvent<"check_run.rerequested">,
): Promise<void> {
  const { check_run } = event.payload;
  const oldRunId = check_run.external_id;
  if (!oldRunId) return;

  // Trigger a fresh run that copies the input of the old one.
  await acmeClient.rerun(oldRunId);
}
