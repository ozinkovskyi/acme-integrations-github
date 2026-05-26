import { request } from "undici";

const ACME_BASE_URL = process.env.ACME_BASE_URL ?? "https://api.acmeworkflow.example/v1";
const ACME_API_KEY = process.env.ACME_API_KEY ?? "dev-only-api-key";

interface Run {
  id: string;
  status: string;
  startedAt: string;
}

export const acmeClient = {
  async triggerRun(workflowId: string, input: Record<string, unknown>): Promise<Run> {
    const res = await request(`${ACME_BASE_URL}/workflows/${workflowId}/runs`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${ACME_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ input }),
    });
    if (res.statusCode !== 202) {
      throw new Error(`acme returned ${res.statusCode}`);
    }
    return (await res.body.json()) as Run;
  },

  async rerun(runId: string): Promise<Run> {
    const res = await request(`${ACME_BASE_URL}/runs/${runId}/rerun`, {
      method: "POST",
      headers: { authorization: `Bearer ${ACME_API_KEY}` },
    });
    return (await res.body.json()) as Run;
  },
};
