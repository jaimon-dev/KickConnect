/**
 * Lightweight zero-dependency in-memory rate limiter for auth endpoints.
 */
const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 15,
  keyGenerator = (req) => req.ip || req.socket?.remoteAddress || 'unknown',
  message = 'Too many requests. Please try again later.',
} = {}) => {
  const hits = new Map();

  // Periodically prune expired entries to prevent unbounded memory growth.
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  const middleware = (req, res, next) => {
    const now = Date.now();
    const key = String(keyGenerator(req));
    let entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      const retryAfterMin = Math.ceil(retryAfterSec / 60);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        message: typeof message === 'function' ? message(retryAfterMin, retryAfterSec) : message,
      });
    }

    return next();
  };

  middleware.resetKey = (req) => {
    hits.delete(String(keyGenerator(req)));
  };

  return middleware;
};

module.exports = { createRateLimiter };
