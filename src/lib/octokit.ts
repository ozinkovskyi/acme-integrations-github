import { App } from "@octokit/app";

const appId = Number(process.env.GITHUB_APP_ID ?? 0);
const privateKey = process.env.GITHUB_APP_PRIVATE_KEY ?? "";

const app = appId && privateKey ? new App({ appId, privateKey }) : null;

const cache = new Map<number, ReturnType<App["getInstallationOctokit"]> extends Promise<infer T> ? T : never>();

/**
 * Get an Octokit instance scoped to a specific installation. Tokens
 * are minted on demand by `@octokit/app` and cached for ~1 hour
 * internally.
 */
export async function octokitForInstallation(installationId: number) {
  if (!app) {
    throw new Error("GitHub App not configured (set GITHUB_APP_ID + GITHUB_APP_PRIVATE_KEY)");
  }
  const cached = cache.get(installationId);
  if (cached) return cached;
  const octokit = await app.getInstallationOctokit(installationId);
  cache.set(installationId, octokit);
  return octokit;
}
