import { Context, Next } from 'hono';

interface RateLimitOptions {
  limit: number;
  windowMs: number;
  message?: string;
  keyGenerator?: (c: Context) => string | Promise<string>;
}

export const rateLimit = (options: RateLimitOptions) => {
  const { limit, windowMs, message = 'Too many requests, please try again later.', keyGenerator = (c: Context) => c.req.ip } = options;

  const cache = new Map<string, number>();

  return async (c: Context, next: Next) => {
    const key = await keyGenerator(c);
    const now = Date.now();

    if (cache.has(key)) {
      const requestCount = cache.get(key) || 0;
      if (requestCount >= limit) {
        c.status(429);
        return c.json({ message });
      }
      cache.set(key, requestCount + 1);
    } else {
      cache.set(key, 1);
      setTimeout(() => {
        cache.delete(key);
      }, windowMs);
    }

    await next();
  };
};

interface AuthRateLimitOptions {
  failedAttempts: number;
  blockDurationMs: number;
  message?: string;
  keyGenerator?: (c: Context) => string | Promise<string>;
}

export const authRateLimit = (options: AuthRateLimitOptions) => {
  const { failedAttempts, blockDurationMs, message = 'Too many failed attempts, please try again later.', keyGenerator = (c: Context) => c.req.ip } = options;

  const attemptsCache = new Map<string, number>();
  const blockCache = new Map<string, number>();

  return async (c: Context, next: Next) => {
    const key = await keyGenerator(c);
    const now = Date.now();

    if (blockCache.has(key) && blockCache.get(key)! > now) {
      c.status(429);
      return c.json({ message: 'Too many failed attempts. Please try again after 10 minutes.' });
    }

    if (attemptsCache.has(key)) {
      const attemptCount = attemptsCache.get(key) || 0;
      if (attemptCount >= failedAttempts) {
        blockCache.set(key, now + blockDurationMs);
        attemptsCache.delete(key);
        c.status(429);
        return c.json({ message: 'Too many failed attempts. Please try again after 10 minutes.' });
      }
    } 

    c.set('authRateLimit', {
      increment: () => {
        attemptsCache.set(key, (attemptsCache.get(key) || 0) + 1);
      },
      clear: () => {
        attemptsCache.delete(key);
      },
    });

    await next();
  };
};
