/**
 * Expert Near - Premium Redis Configuration
 * Advanced caching, session management, and queue system for scalable architecture
 */
import Redis from 'ioredis';
/**
 * Primary Redis Client for general caching and sessions
 */
export declare const redisClient: Redis;
/**
 * Session Redis Client for user sessions
 */
export declare const sessionRedis: Redis;
/**
 * Queue Redis Client for background jobs
 */
export declare const queueRedis: Redis;
/**
 * Real-time Redis Client for Socket.IO and live features
 */
export declare const realtimeRedis: Redis;
/**
 * Premium Cache Service Class
 */
export declare class CacheService {
    private static instance;
    private client;
    private constructor();
    static getInstance(): CacheService;
    /**
     * Set cache with TTL
     */
    set(key: string, value: any, ttlSeconds?: number): Promise<void>;
    /**
     * Get cached value
     */
    get<T = any>(key: string): Promise<T | null>;
    /**
     * Delete cache entry
     */
    delete(key: string): Promise<void>;
    /**
     * Delete multiple cache entries by pattern
     */
    deletePattern(pattern: string): Promise<void>;
    /**
     * Check if key exists
     */
    exists(key: string): Promise<boolean>;
    /**
     * Set cache with hash structure
     */
    hset(key: string, field: string, value: any, ttlSeconds?: number): Promise<void>;
    /**
     * Get hash field value
     */
    hget<T = any>(key: string, field: string): Promise<T | null>;
    /**
     * Get all hash fields
     */
    hgetall<T = any>(key: string): Promise<Record<string, T> | null>;
}
/**
 * Session Management Service
 */
export declare class SessionService {
    private static instance;
    private client;
    private constructor();
    static getInstance(): SessionService;
    /**
     * Create user session
     */
    createSession(userId: number, sessionData: any, ttlSeconds?: number): Promise<string>;
    /**
     * Get session data
     */
    getSession(userId: number, sessionId: string): Promise<any | null>;
    /**
     * Destroy session
     */
    destroySession(userId: number, sessionId: string): Promise<void>;
    /**
     * Destroy all user sessions
     */
    destroyAllUserSessions(userId: number): Promise<void>;
}
/**
 * Rate Limiting Service
 */
export declare class RateLimitService {
    private static instance;
    private client;
    private constructor();
    static getInstance(): RateLimitService;
    /**
     * Check and increment rate limit
     */
    checkRateLimit(key: string, maxRequests?: number, windowSeconds?: number): Promise<{
        allowed: boolean;
        remaining: number;
        resetTime: number;
    }>;
}
/**
 * Initialize Redis connections
 */
export declare const initializeRedis: () => Promise<void>;
/**
 * Close all Redis connections
 */
export declare const closeRedis: () => Promise<void>;
/**
 * Redis health check
 */
export declare const checkRedisHealth: () => Promise<{
    status: "healthy" | "unhealthy";
    details: any;
}>;
export declare const cacheService: CacheService;
export declare const sessionService: SessionService;
export declare const rateLimitService: RateLimitService;
