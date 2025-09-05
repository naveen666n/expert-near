/**
 * Expert Near - Advanced Rate Limiting Middleware
 * Multi-tier rate limiting with Redis backend
 */

import { Request, Response, NextFunction } from 'express';
import { rateLimitService } from '@/config/redis';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types/express';

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum requests per window
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
  keyGenerator?: (req: Request) => string; // Custom key generator
  onLimitReached?: (req: Request, res: Response) => void; // Custom handler
}

/**
 * Generic rate limiting middleware
 */
export const rateLimit = (options: RateLimitOptions) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Generate rate limit key
      const key = options.keyGenerator ? 
        options.keyGenerator(req) : 
        `rate_limit:${req.ip}:${req.path}`;

      // Check rate limit
      const windowSeconds = Math.floor(options.windowMs / 1000);
      const result = await rateLimitService.checkRateLimit(key, options.max, windowSeconds);

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', options.max);
      res.setHeader('X-RateLimit-Remaining', result.remaining);
      res.setHeader('X-RateLimit-Reset', new Date(result.resetTime).toISOString());

      if (!result.allowed) {
        const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
        res.setHeader('Retry-After', retryAfter);

        if (options.onLimitReached) {
          options.onLimitReached(req, res);
          return;
        }

        logger.warn(`Rate limit exceeded for key: ${key}`, {
          ip: req.ip,
          path: req.path,
          method: req.method,
          userAgent: req.get('User-Agent')
        });

        res.status(429).json({
          success: false,
          message: 'Too many requests, please try again later',
          code: 'RATE_LIMIT_EXCEEDED',
          details: {
            limit: options.max,
            window_ms: options.windowMs,
            retry_after_seconds: retryAfter,
            reset_time: new Date(result.resetTime).toISOString()
          }
        });
        return;
      }

      next();

    } catch (error) {
      logger.error('Rate limiting middleware error:', error);
      next(); // Continue on error (fail open)
    }
  };
};

/**
 * Authentication endpoint rate limiting (stricter)
 */
export const rateLimitAuth = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  keyGenerator: (req) => `auth:${req.ip}`,
  onLimitReached: (req, res) => {
    logger.warn('Authentication rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userAgent: req.get('User-Agent')
    });

    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again in 15 minutes.',
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      retry_after_minutes: 15
    });
  }
});

/**
 * API rate limiting (per IP)
 */
export const rateLimitApi = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  keyGenerator: (req) => `api:${req.ip}`
});

/**
 * User-specific rate limiting
 */
export const rateLimitUser = (maxRequests: number = 60, windowMs: number = 60 * 1000) => {
  return rateLimit({
    windowMs,
    max: maxRequests,
    keyGenerator: (req: AuthenticatedRequest) => {
      const userId = req.user?.id;
      return userId ? `user:${userId}` : `ip:${req.ip}`;
    }
  });
};

/**
 * File upload rate limiting
 */
export const rateLimitUpload = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 uploads per hour
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `upload:user:${userId}` : `upload:ip:${req.ip}`;
  }
});

/**
 * Search rate limiting
 */
export const rateLimitSearch = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 30, // 30 searches per 5 minutes
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `search:user:${userId}` : `search:ip:${req.ip}`;
  }
});

/**
 * Email sending rate limiting
 */
export const rateLimitEmail = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 emails per hour
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `email:user:${userId}` : `email:ip:${req.ip}`;
  }
});

/**
 * SMS sending rate limiting
 */
export const rateLimitSMS = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 SMS per hour
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `sms:user:${userId}` : `sms:ip:${req.ip}`;
  }
});

/**
 * Password reset rate limiting
 */
export const rateLimitPasswordReset = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 password reset attempts per hour
  keyGenerator: (req) => `password_reset:${req.ip}:${req.body?.email || 'unknown'}`
});

/**
 * Registration rate limiting
 */
export const rateLimitRegistration = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 registrations per IP per hour
  keyGenerator: (req) => `registration:${req.ip}`
});

/**
 * Booking rate limiting
 */
export const rateLimitBooking = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 booking attempts per hour
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `booking:user:${userId}` : `booking:ip:${req.ip}`;
  }
});

/**
 * Review rate limiting
 */
export const rateLimitReview = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 20, // 20 reviews per day
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `review:user:${userId}` : `review:ip:${req.ip}`;
  }
});

/**
 * Message/Chat rate limiting
 */
export const rateLimitMessage = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 messages per minute
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return userId ? `message:user:${userId}` : `message:ip:${req.ip}`;
  }
});

/**
 * Admin action rate limiting
 */
export const rateLimitAdmin = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 admin actions per minute
  keyGenerator: (req: AuthenticatedRequest) => {
    const userId = req.user?.id;
    return `admin:user:${userId}`;
  }
});

/**
 * Progressive rate limiting based on user reputation/status
 */
export const progressiveRateLimit = (baseLimit: number, windowMs: number) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.user;
      let limit = baseLimit;

      if (user) {
        // Adjust limit based on user status
        if (user.is_premium) {
          limit *= 2; // Premium users get 2x limit
        }
        
        if (user.role === 'expert') {
          limit *= 1.5; // Experts get 1.5x limit
        }
        
        // Reduce limit for users with poor reputation (if implemented)
        // if (user.reputation_score < 3) {
        //   limit *= 0.5;
        // }
      }

      const rateLimitMiddleware = rateLimit({
        windowMs,
        max: Math.floor(limit),
        keyGenerator: (req: AuthenticatedRequest) => {
          const userId = req.user?.id;
          return userId ? `progressive:user:${userId}` : `progressive:ip:${req.ip}`;
        }
      });

      await rateLimitMiddleware(req, res, next);

    } catch (error) {
      logger.error('Progressive rate limiting error:', error);
      next();
    }
  };
};

/**
 * Geographic rate limiting (country-based)
 */
export const geoRateLimit = (countryLimits: Record<string, { max: number; windowMs: number }>) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get country from IP (would need GeoIP service)
      const country = req.headers['cf-ipcountry'] as string || 'US'; // Cloudflare header or default
      
      const limits = countryLimits[country] || countryLimits['default'] || { max: 100, windowMs: 15 * 60 * 1000 };
      
      const rateLimitMiddleware = rateLimit({
        windowMs: limits.windowMs,
        max: limits.max,
        keyGenerator: (req) => `geo:${country}:${req.ip}`
      });

      await rateLimitMiddleware(req, res, next);

    } catch (error) {
      logger.error('Geographic rate limiting error:', error);
      next();
    }
  };
};

/**
 * Sliding window rate limiter for more precise control
 */
export class SlidingWindowRateLimit {
  private windows: Map<string, Array<{ timestamp: number; count: number }>> = new Map();

  constructor(
    private maxRequests: number,
    private windowMs: number,
    private subWindowCount: number = 10
  ) {}

  async checkLimit(key: string): Promise<{ allowed: boolean; remaining: number }> {
    const now = Date.now();
    const subWindowMs = this.windowMs / this.subWindowCount;
    
    let window = this.windows.get(key);
    if (!window) {
      window = [];
      this.windows.set(key, window);
    }

    // Clean old entries
    const cutoff = now - this.windowMs;
    this.windows.set(key, window.filter(entry => entry.timestamp > cutoff));
    window = this.windows.get(key)!;

    // Calculate current usage
    const totalCount = window.reduce((sum, entry) => sum + entry.count, 0);

    if (totalCount >= this.maxRequests) {
      return { allowed: false, remaining: 0 };
    }

    // Add current request
    const subWindowStart = Math.floor(now / subWindowMs) * subWindowMs;
    const existingEntry = window.find(entry => entry.timestamp === subWindowStart);
    
    if (existingEntry) {
      existingEntry.count++;
    } else {
      window.push({ timestamp: subWindowStart, count: 1 });
    }

    return { allowed: true, remaining: this.maxRequests - totalCount - 1 };
  }

  middleware() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const key = `sliding:${req.ip}:${req.path}`;
        const result = await this.checkLimit(key);

        res.setHeader('X-RateLimit-Limit', this.maxRequests);
        res.setHeader('X-RateLimit-Remaining', result.remaining);

        if (!result.allowed) {
          res.status(429).json({
            success: false,
            message: 'Rate limit exceeded',
            code: 'RATE_LIMIT_EXCEEDED'
          });
          return;
        }

        next();

      } catch (error) {
        logger.error('Sliding window rate limit error:', error);
        next();
      }
    };
  }
}