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
  const { limit, duration, message = 'Too many requests, please try again later.', keyPrefix = 'rateLimit', redis } = options;

  if (!redis || !redis.get || !redis.set) {
    throw new Error('Redis client with get and set methods is required.');
  }

  return async (c: Context, next: Next) => {
    const ipAddress = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || c.req.ip;
    const key = `${keyPrefix}:${ipAddress}`;

    const count = await redis.get(key);

    if (count && parseInt(count) > limit) {
      c.status(429);
      return c.json({ message });
    }

    await redis.set(key, (count ? parseInt(count) + 1 : 1).toString(), { ex: duration });

    await next();
  };
};
