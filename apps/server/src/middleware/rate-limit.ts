import { Context, Next } from 'hono';

interface RateLimitOptions {
  limit: number;
  windowMs: number;
  message?: string;
  keyGenerator?: (c: Context) => string | Promise<string>;
}

export function rateLimit(options: RateLimitOptions) {
  const { limit, windowMs, message = 'Too many requests, please try again later.', keyGenerator = (c: Context) => c.req.ip } = options;

  const attempts = new Map<string, number>();
  const blockedUntil = new Map<string, number>();

  return async function rateLimitMiddleware(c: Context, next: Next) {
    const key = await keyGenerator(c);

    if (blockedUntil.has(key)) {
      const blockExpiry = blockedUntil.get(key)!;
      if (Date.now() < blockExpiry) {
        c.status(429);
        return c.json({ message: 'Too many failed attempts. Please try again after 10 minutes.' });
      }
      blockedUntil.delete(key);
      attempts.delete(key);
    }

    const currentAttempts = attempts.get(key) || 0;

    if (currentAttempts >= limit) {
      blockedUntil.set(key, Date.now() + windowMs);
      attempts.delete(key);
      c.status(429);
      return c.json({ message: 'Too many failed attempts. Please try again after 10 minutes.' });
    }

    try {
      await next();

      if (c.res.status >= 400 && c.res.status < 500) {
          attempts.set(key, currentAttempts + 1);
      } else if (c.res.status < 400) {
        attempts.delete(key);
        blockedUntil.delete(key);
      }
    } catch (error) {
      attempts.set(key, currentAttempts + 1);
      throw error;
    }
  };
}
