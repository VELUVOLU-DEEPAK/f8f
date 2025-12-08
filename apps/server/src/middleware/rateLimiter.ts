import { Context, MiddlewareHandler } from "hono";

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number;      // Max requests per windowMs
  message?: string; // Custom message for rate limit exceeded
  statusCode?: number; // Custom status code for rate limit exceeded
}

// In-memory store for rate limiting.
// In a production environment, this should be replaced with a persistent store like Redis.
const requestCounts = new Map<string, { count: number; firstRequestTime: number }>();

export const rateLimiter = (options: RateLimitOptions): MiddlewareHandler => {
  const { windowMs, max, message = "Too many requests, please try again later.", statusCode = 429 } = options;

  // Cleanup old entries periodically to prevent memory leak
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of requestCounts.entries()) {
      if (now - value.firstRequestTime > windowMs) {
        requestCounts.delete(key);
      }
    }
  }, windowMs); // Clean up every windowMs

  return async (c: Context, next) => {
    // Get IP address from X-Forwarded-For (for proxies) or c.req.ip
    // Be aware that X-Forwarded-For can be spoofed, and proper proxy configuration is needed.
    const ip = c.req.header("X-Forwarded-For") || c.req.ip;
    if (!ip) {
      console.warn("Could not determine IP address for rate limiting.");
      return next(); // Continue without rate limiting if IP is unknown
    }

    let entry = requestCounts.get(ip);
    const now = Date.now();

    if (!entry || now - entry.firstRequestTime > windowMs) {
      // First request or current window expired, reset count
      entry = { count: 1, firstRequestTime: now };
      requestCounts.set(ip, entry);
    } else {
      // Within the window, increment count
      entry.count++;
      requestCounts.set(ip, entry);
    }

    if (entry.count > max) {
      return c.json({ error: message }, statusCode);
    }

    await next();
  };
};
