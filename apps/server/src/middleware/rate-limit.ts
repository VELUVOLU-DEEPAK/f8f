import { Context, Next } from 'hono';

interface RateLimitOptions {
  limit: number;
  duration: number;
  message?: string;
  keyPrefix?: string;
  redis?: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string, options?: { ex?: number }) => Promise<void>;
  };
}

export const rateLimit = (options: RateLimitOptions) => {
  if (!options.redis) {
    throw new Error('Redis client is required for rate limiting.');
  }

  const { limit, duration, message = 'Too many requests, please try again later.', keyPrefix = 'rl' } = options;

  return async (c: Context, next: Next) => {
    const ipAddress = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || c.req.ip;
    const key = `${keyPrefix}:${ipAddress}`;

    const count = await options.redis!.get(key);
    const currentCount = count ? parseInt(count, 10) : 0;

    if (currentCount >= limit) {
      c.status(429);
      return c.json({ message });
    }

    await options.redis!.set(key, (currentCount + 1).toString(), { ex: duration });
    await next();
  };
};
