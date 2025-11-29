import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { Worker } from "./classes/worker";
import { auth } from "./lib/auth";
import { startEmailMonitor } from "./lib/email-monitor";
import { startWorkflowProcessor } from "./lib/workflow-processor";
import { handleWebhookExecute } from "./route/workflow/webhook-execute";
import { appRouter } from "./routers";

interface User {
  id: string;
  name?: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const app = new Hono<{
  Variables: {
    user: User;
  };
}>();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    allowMethods: ["GET", "POST", "OPTIONS", "PUT", "DELETE", "PATCH"],
    allowHeaders: ["Content-Type", "Authorization", "x-webhook-secret"],
    credentials: true,
  }),
);

app.all("/api/webhook/execute/:workflowId/*", handleWebhookExecute);

app.use("/api/v1/*", async (c, next) => {
  try {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });
    if (!session || !session.user) {
      return c.json({ error: "Unauthorized" }, 401);
    }
    c.set("user", session.user);
    await next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return c.json({ error: "Unauthorized" }, 401);
  }
});

import { rateLimit } from './middleware/rate-limit';

const redisClient = {
  get: async (key: string) => {
    const value = await c.env.DB.get(key);
    return value
  },
  set: async (key: string, value: string, options?: { ex?: number }) => {
    if (options?.ex) {
      await c.env.DB.put(key, value, { expirationTtl: options.ex })
    } else {
      await c.env.DB.put(key, value)
    }
  }
}

app.use("/api/auth/*", rateLimit({
  limit: 5,
  duration: 60 * 10, // 10 minutes
  message: 'Too many failed attempts. Please try again in 10 minutes.',
  redis: redisClient,
  keyPrefix: 'auth_rl'
}), async (c) => {
  const request = c.req.raw;
  try {
    const response = await auth.handler(request);
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return c.text("Auth Error", 500);
  }
});

app.get("/", (c) => {
  return c.text("OK");
});
app.route("/api/v1", appRouter);

Worker.startAllCrons().catch(console.error);
startEmailMonitor();
startWorkflowProcessor();

const port = process.env.PORT || 3000;

export default {
  port,
  fetch: app.fetch,
};
