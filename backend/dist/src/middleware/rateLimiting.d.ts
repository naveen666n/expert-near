/**
 * Expert Near - Advanced Rate Limiting Middleware
 * Multi-tier rate limiting with Redis backend
 */
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types/express';
interface RateLimitOptions {
    windowMs: number;
    max: number;
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
    keyGenerator?: (req: Request) => string;
    onLimitReached?: (req: Request, res: Response) => void;
}
/**
 * Generic rate limiting middleware
 */
export declare const rateLimit: (options: RateLimitOptions) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Authentication endpoint rate limiting (stricter)
 */
export declare const rateLimitAuth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * API rate limiting (per IP)
 */
export declare const rateLimitApi: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * User-specific rate limiting
 */
export declare const rateLimitUser: (maxRequests?: number, windowMs?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * File upload rate limiting
 */
export declare const rateLimitUpload: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Search rate limiting
 */
export declare const rateLimitSearch: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Email sending rate limiting
 */
export declare const rateLimitEmail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * SMS sending rate limiting
 */
export declare const rateLimitSMS: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Password reset rate limiting
 */
export declare const rateLimitPasswordReset: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Registration rate limiting
 */
export declare const rateLimitRegistration: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Booking rate limiting
 */
export declare const rateLimitBooking: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Review rate limiting
 */
export declare const rateLimitReview: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Message/Chat rate limiting
 */
export declare const rateLimitMessage: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Admin action rate limiting
 */
export declare const rateLimitAdmin: (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Progressive rate limiting based on user reputation/status
 */
export declare const progressiveRateLimit: (baseLimit: number, windowMs: number) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Geographic rate limiting (country-based)
 */
export declare const geoRateLimit: (countryLimits: Record<string, {
    max: number;
    windowMs: number;
}>) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Sliding window rate limiter for more precise control
 */
export declare class SlidingWindowRateLimit {
    private maxRequests;
    private windowMs;
    private subWindowCount;
    private windows;
    constructor(maxRequests: number, windowMs: number, subWindowCount?: number);
    checkLimit(key: string): Promise<{
        allowed: boolean;
        remaining: number;
    }>;
    middleware(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
export {};
