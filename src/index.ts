import Fastify from "fastify";
import rawBody from "@fastify/raw-body";
import { Webhooks } from "@octokit/webhooks";
import { onIssueComment } from "./handlers/issue-comment.js";
import { onPullRequest } from "./handlers/pull-request.js";
import { onCheckRun } from "./handlers/check-run.js";
import { onPush } from "./handlers/push.js";

const WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET ?? "dev-only-secret";

const webhooks = new Webhooks({ secret: WEBHOOK_SECRET });

webhooks.on("issue_comment.created", onIssueComment);
webhooks.on(["pull_request.opened", "pull_request.synchronize"], onPullRequest);
webhooks.on("check_run.rerequested", onCheckRun);
webhooks.on("push", onPush);

webhooks.onError((err) => {
  console.error("webhook handler error:", err);
});

const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? "info" } });

await app.register(rawBody, {
  global: false,
  runFirst: true,
});

app.post(
  "/webhook",
  { config: { rawBody: true } },
  async (req, reply) => {
    const id = req.headers["x-github-delivery"] as string;
    const name = req.headers["x-github-event"] as string;
    const signature = req.headers["x-hub-signature-256"] as string;
    const body = (req as { rawBody?: string }).rawBody ?? "";

    try {
      await webhooks.verifyAndReceive({
        id,
        name: name as never,
        signature,
        payload: body,
      });
      reply.code(200).send({ ok: true });
    } catch (err) {
      app.log.warn({ err }, "webhook verification failed");
      reply.code(401).send({ error: "invalid signature" });
    }
  },
);

app.get("/health", async () => ({ status: "ok" }));

const port = Number(process.env.PORT ?? 3011);
await app.listen({ port, host: "0.0.0.0" });
app.log.info({ port }, "acme-integrations-github listening");
