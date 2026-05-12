/**
 * Rate limiting middleware to prevent brute force attacks
 * Tracks requests by IP address and enforces limits
 */

import { Request, Response, NextFunction } from "express";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export interface RateLimitOptions {
  windowMs?: number; // Time window in milliseconds (default: 15 minutes)
  maxRequests?: number; // Max requests per window (default: 5)
  message?: string; // Error message
  keyGenerator?: (req: Request) => string; // Custom key generator
}

/**
 * Create a rate limit middleware
 */
export function createRateLimiter(options: RateLimitOptions = {}) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    maxRequests = 5,
    message = "Too many requests, please try again later",
    keyGenerator = (req: Request) => req.ip || "unknown",
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req);
    const now = Date.now();

    // Initialize or get existing record
    if (!store[key]) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    const record = store[key];

    // Reset if window has expired
    if (now > record.resetTime) {
      record.count = 0;
      record.resetTime = now + windowMs;
    }

    // Increment counter
    record.count++;

    // Check if limit exceeded
    if (record.count > maxRequests) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      res.set("Retry-After", retryAfter.toString());
      return res.status(429).json({
        error: message,
        retryAfter,
      });
    }

    // Add rate limit info to response headers
    res.set("X-RateLimit-Limit", maxRequests.toString());
    res.set("X-RateLimit-Remaining", (maxRequests - record.count).toString());
    res.set("X-RateLimit-Reset", record.resetTime.toString());

    next();
  };
}

/**
 * Clean up old entries from store periodically
 */
export function cleanupRateLimitStore() {
  setInterval(() => {
    const now = Date.now();
    for (const key in store) {
      if (store[key].resetTime < now) {
        delete store[key];
      }
    }
  }, 60 * 1000); // Clean up every minute
}

/**
 * Get rate limit status for a key (for testing/debugging)
 */
export function getRateLimitStatus(key: string) {
  return store[key] || null;
}

/**
 * Reset rate limit for a key (for testing/debugging)
 */
export function resetRateLimit(key: string) {
  delete store[key];
}

/**
 * Clear all rate limit data (for testing)
 */
export function clearRateLimitStore() {
  for (const key in store) {
    delete store[key];
  }
}
