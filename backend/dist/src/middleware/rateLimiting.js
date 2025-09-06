"use strict";
/**
 * Expert Near - Advanced Rate Limiting Middleware
 * Multi-tier rate limiting with Redis backend
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlidingWindowRateLimit = exports.geoRateLimit = exports.progressiveRateLimit = exports.rateLimitAdmin = exports.rateLimitMessage = exports.rateLimitReview = exports.rateLimitBooking = exports.rateLimitRegistration = exports.rateLimitPasswordReset = exports.rateLimitSMS = exports.rateLimitEmail = exports.rateLimitSearch = exports.rateLimitUpload = exports.rateLimitUser = exports.rateLimitApi = exports.rateLimitAuth = exports.rateLimit = void 0;
const redis_1 = require("@/config/redis");
const logger_1 = require("@/utils/logger");
/**
 * Generic rate limiting middleware
 */
const rateLimit = (options) => {
    return async (req, res, next) => {
        try {
            // Generate rate limit key
            const key = options.keyGenerator ?
                options.keyGenerator(req) :
                `rate_limit:${req.ip}:${req.path}`;
            // Check rate limit
            const windowSeconds = Math.floor(options.windowMs / 1000);
            const result = await redis_1.rateLimitService.checkRateLimit(key, options.max, windowSeconds);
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
                logger_1.logger.warn(`Rate limit exceeded for key: ${key}`, {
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
        }
        catch (error) {
            logger_1.logger.error('Rate limiting middleware error:', error);
            next(); // Continue on error (fail open)
        }
    };
};
exports.rateLimit = rateLimit;
/**
 * Authentication endpoint rate limiting (stricter)
 */
exports.rateLimitAuth = (0, exports.rateLimit)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    keyGenerator: (req) => `auth:${req.ip}`,
    onLimitReached: (req, res) => {
        logger_1.logger.warn('Authentication rate limit exceeded', {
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
exports.rateLimitApi = (0, exports.rateLimit)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per window
    keyGenerator: (req) => `api:${req.ip}`
});
/**
 * User-specific rate limiting
 */
const rateLimitUser = (maxRequests = 60, windowMs = 60 * 1000) => {
    return (0, exports.rateLimit)({
        windowMs,
        max: maxRequests,
        keyGenerator: (req) => {
            const userId = req.user?.id;
            return userId ? `user:${userId}` : `ip:${req.ip}`;
        }
    });
};
exports.rateLimitUser = rateLimitUser;
/**
 * File upload rate limiting
 */
exports.rateLimitUpload = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // 50 uploads per hour
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `upload:user:${userId}` : `upload:ip:${req.ip}`;
    }
});
/**
 * Search rate limiting
 */
exports.rateLimitSearch = (0, exports.rateLimit)({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 30, // 30 searches per 5 minutes
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `search:user:${userId}` : `search:ip:${req.ip}`;
    }
});
/**
 * Email sending rate limiting
 */
exports.rateLimitEmail = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 emails per hour
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `email:user:${userId}` : `email:ip:${req.ip}`;
    }
});
/**
 * SMS sending rate limiting
 */
exports.rateLimitSMS = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // 5 SMS per hour
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `sms:user:${userId}` : `sms:ip:${req.ip}`;
    }
});
/**
 * Password reset rate limiting
 */
exports.rateLimitPasswordReset = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 password reset attempts per hour
    keyGenerator: (req) => `password_reset:${req.ip}:${req.body?.email || 'unknown'}`
});
/**
 * Registration rate limiting
 */
exports.rateLimitRegistration = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // 5 registrations per IP per hour
    keyGenerator: (req) => `registration:${req.ip}`
});
/**
 * Booking rate limiting
 */
exports.rateLimitBooking = (0, exports.rateLimit)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 booking attempts per hour
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `booking:user:${userId}` : `booking:ip:${req.ip}`;
    }
});
/**
 * Review rate limiting
 */
exports.rateLimitReview = (0, exports.rateLimit)({
    windowMs: 24 * 60 * 60 * 1000, // 24 hours
    max: 20, // 20 reviews per day
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `review:user:${userId}` : `review:ip:${req.ip}`;
    }
});
/**
 * Message/Chat rate limiting
 */
exports.rateLimitMessage = (0, exports.rateLimit)({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 messages per minute
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return userId ? `message:user:${userId}` : `message:ip:${req.ip}`;
    }
});
/**
 * Admin action rate limiting
 */
exports.rateLimitAdmin = (0, exports.rateLimit)({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 admin actions per minute
    keyGenerator: (req) => {
        const userId = req.user?.id;
        return `admin:user:${userId}`;
    }
});
/**
 * Progressive rate limiting based on user reputation/status
 */
const progressiveRateLimit = (baseLimit, windowMs) => {
    return async (req, res, next) => {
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
            const rateLimitMiddleware = (0, exports.rateLimit)({
                windowMs,
                max: Math.floor(limit),
                keyGenerator: (req) => {
                    const userId = req.user?.id;
                    return userId ? `progressive:user:${userId}` : `progressive:ip:${req.ip}`;
                }
            });
            await rateLimitMiddleware(req, res, next);
        }
        catch (error) {
            logger_1.logger.error('Progressive rate limiting error:', error);
            next();
        }
    };
};
exports.progressiveRateLimit = progressiveRateLimit;
/**
 * Geographic rate limiting (country-based)
 */
const geoRateLimit = (countryLimits) => {
    return async (req, res, next) => {
        try {
            // Get country from IP (would need GeoIP service)
            const country = req.headers['cf-ipcountry'] || 'US'; // Cloudflare header or default
            const limits = countryLimits[country] || countryLimits['default'] || { max: 100, windowMs: 15 * 60 * 1000 };
            const rateLimitMiddleware = (0, exports.rateLimit)({
                windowMs: limits.windowMs,
                max: limits.max,
                keyGenerator: (req) => `geo:${country}:${req.ip}`
            });
            await rateLimitMiddleware(req, res, next);
        }
        catch (error) {
            logger_1.logger.error('Geographic rate limiting error:', error);
            next();
        }
    };
};
exports.geoRateLimit = geoRateLimit;
/**
 * Sliding window rate limiter for more precise control
 */
class SlidingWindowRateLimit {
    maxRequests;
    windowMs;
    subWindowCount;
    windows = new Map();
    constructor(maxRequests, windowMs, subWindowCount = 10) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
        this.subWindowCount = subWindowCount;
    }
    async checkLimit(key) {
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
        window = this.windows.get(key);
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
        }
        else {
            window.push({ timestamp: subWindowStart, count: 1 });
        }
        return { allowed: true, remaining: this.maxRequests - totalCount - 1 };
    }
    middleware() {
        return async (req, res, next) => {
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
            }
            catch (error) {
                logger_1.logger.error('Sliding window rate limit error:', error);
                next();
            }
        };
    }
}
exports.SlidingWindowRateLimit = SlidingWindowRateLimit;
//# sourceMappingURL=rateLimiting.js.map