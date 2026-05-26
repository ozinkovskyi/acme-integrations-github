import type { EmitterWebhookEvent } from "@octokit/webhooks";
import { octokitForInstallation } from "../lib/octokit.js";
import { acmeClient } from "../lib/acme-client.js";

/**
 * On every PR opened/synchronized, check whether the repo has a
 * `.acme/workflows.yml` config that triggers workflows for this PR.
 * If yes, fire them and post check runs.
 */
export async function onPullRequest(
  event: EmitterWebhookEvent<"pull_request.opened"> | EmitterWebhookEvent<"pull_request.synchronize">,
): Promise<void> {
  const { pull_request, repository, installation } = event.payload;
  if (!installation) return;

  const octokit = await octokitForInstallation(installation.id);

  // Load .acme/workflows.yml from the PR's head ref.
  let config: AcmeConfig | null = null;
  try {
    const { data } = await octokit.rest.repos.getContent({
      owner: repository.owner.login,
      repo: repository.name,
      path: ".acme/workflows.yml",
      ref: pull_request.head.ref,
    });
    if (!("content" in data)) return;
    const raw = Buffer.from(data.content, "base64").toString("utf8");
    config = parseAcmeConfig(raw);
  } catch {
    // No config — nothing to do.
    return;
  }

  if (!config) return;

  for (const wf of config.on_pull_request ?? []) {
    const run = await acmeClient.triggerRun(wf.workflow_id, {
      pullRequest: { repo: repository.full_name, number: pull_request.number, head_sha: pull_request.head.sha },
      triggeredBy: `github-pr:${pull_request.user.login}`,
    });
    await octokit.rest.checks.create({
      owner: repository.owner.login,
      repo: repository.name,
      name: `Acme: ${wf.workflow_id}`,
      head_sha: pull_request.head.sha,
      status: "in_progress",
      details_url: `https://app.acmeworkflow.example/runs/${run.id}`,
      external_id: run.id,
    });
  }
}

interface AcmeConfig {
  on_pull_request?: Array<{ workflow_id: string }>;
  on_push?: Array<{ workflow_id: string; branches?: string[] }>;
}

function parseAcmeConfig(_raw: string): AcmeConfig {
  // Stub — real impl uses `yaml` package. Returning empty config so the
  // handler compiles; we never actually parse user YAML in this scaffold.
  return {};
}
