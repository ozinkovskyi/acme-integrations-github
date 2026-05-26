import type { EmitterWebhookEvent } from "@octokit/webhooks";
import { octokitForInstallation } from "../lib/octokit.js";
import { acmeClient } from "../lib/acme-client.js";

const COMMAND_PATTERN = /^\/acme\s+run\s+(\S+)\s*(.*)$/m;

/**
 * Handle `/acme run <workflow-id> [input-json]` comments on PRs.
 * Other comment types are ignored.
 */
export async function onIssueComment(
  event: EmitterWebhookEvent<"issue_comment.created">,
): Promise<void> {
  const { comment, issue, repository, installation } = event.payload;
  if (!installation) return;
  if (!issue.pull_request) return; // only PRs, not regular issues

  const match = comment.body.match(COMMAND_PATTERN);
  if (!match) return;

  const workflowId = match[1]!;
  const inputText = match[2]?.trim();
  let input: Record<string, unknown> = {};
  if (inputText) {
    try {
      input = JSON.parse(inputText);
    } catch {
      // Reply with a hint instead of silently ignoring.
      await replyTo(event, "Could not parse input JSON. Usage: `/acme run wf_xxx {\"key\":\"value\"}`");
      return;
    }
  }

  // Trigger the run via the acme api-gateway.
  const run = await acmeClient.triggerRun(workflowId, {
    ...input,
    triggeredBy: `github:${comment.user.login}`,
    pullRequest: { repo: repository.full_name, number: issue.number },
  });

  // Create a Check Run anchored to the PR's head SHA.
  const octokit = await octokitForInstallation(installation.id);
  const pr = await octokit.rest.pulls.get({
    owner: repository.owner.login,
    repo: repository.name,
    pull_number: issue.number,
  });
  await octokit.rest.checks.create({
    owner: repository.owner.login,
    repo: repository.name,
    name: `Acme: ${workflowId}`,
    head_sha: pr.data.head.sha,
    status: "in_progress",
    details_url: `https://app.acmeworkflow.example/runs/${run.id}`,
    external_id: run.id,
  });

  await replyTo(event, `:rocket: Triggered \`${workflowId}\` as run \`${run.id}\`. Status will post as a check run.`);
}

async function replyTo(
  event: EmitterWebhookEvent<"issue_comment.created">,
  body: string,
): Promise<void> {
  if (!event.payload.installation) return;
  const octokit = await octokitForInstallation(event.payload.installation.id);
  await octokit.rest.issues.createComment({
    owner: event.payload.repository.owner.login,
    repo: event.payload.repository.name,
    issue_number: event.payload.issue.number,
    body,
  });
}
