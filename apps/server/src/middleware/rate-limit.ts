import { Context, Next } from 'hono';

interface RateLimitOptions {
  limit: number;
  duration: number;
  message?: string;
  keyPrefix?: string;
  redis?: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string, expire: number) => Promise<void>;
  };
}

export function rateLimit(options: RateLimitOptions) {
  const { limit, duration, message = 'Too many requests', keyPrefix = 'rl', redis } = options;

  if (!redis) {
    throw new Error('Redis client is required for rate limiting.');
  }

  return async function rateLimitMiddleware(c: Context, next: Next) {
    const identifier = c.req.ip;
    const key = `${keyPrefix}:${identifier}`;

    const count = await redis.get(key);
    const currentCount = count ? parseInt(count, 10) : 0;

    if (currentCount >= limit) {
      c.status(429);
      return c.json({ message });
    }

    const newCount = currentCount + 1;
    await redis.set(key, newCount.toString(), duration);

    c.set('rateLimitRemaining', (limit - newCount).toString());

    await next();
  };
}
