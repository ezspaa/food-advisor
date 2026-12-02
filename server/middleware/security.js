// Security headers and a simple rate limiter

function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: https:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  });
  next();
}

// after `max` failed requests (4xx) from one IP in `windowMs`, answer 429
function rateLimit({ windowMs, max, message, countAll = false }) {
  const failures = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    let entry = failures.get(key);
    if (!entry || now > entry.reset) {
      entry = { count: 0, reset: now + windowMs };
      failures.set(key, entry);
    }
    if (entry.count >= max) {
      res.set('Retry-After', Math.ceil((entry.reset - now) / 1000));
      return res.status(429).json({ error: message || 'Too many attempts, please try again later' });
    }
    res.on('finish', () => { if (countAll || res.statusCode >= 400) entry.count += 1; });
    next();
  };
}

module.exports = { securityHeaders, rateLimit };
