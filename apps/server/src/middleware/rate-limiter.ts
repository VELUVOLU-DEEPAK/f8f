import { Context, Next } from 'hono';

interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  message?: string;
  keyGenerator?: (c: Context) => string | Promise<string>;
}

export const rateLimiter = (options: RateLimiterOptions) => {
  const { limit, windowMs, message = 'Too many requests, please try again later.', keyGenerator = (c: Context) => c.req.ip } = options;

  const requestCounts = new Map<string, number>();
  const requestTimestamps = new Map<string, number[]>();

  return async (c: Context, next: Next) => {
    const key = await keyGenerator(c);

    const now = Date.now();
    const timestamps = requestTimestamps.get(key) || [];

    // Clean up old timestamps
    while (timestamps.length > 0 && timestamps[0] <= now - windowMs) {
      timestamps.shift();
    }

    const requestCount = timestamps.length;

    if (requestCount >= limit) {
      c.status(429);
      return c.json({ message });
    }

    timestamps.push(now);
    requestTimestamps.set(key, timestamps);

    return next();
  };
};
