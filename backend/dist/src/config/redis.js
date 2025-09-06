"use strict";
/**
 * Expert Near - Premium Redis Configuration
 * Advanced caching, session management, and queue system for scalable architecture
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitService = exports.sessionService = exports.cacheService = exports.checkRedisHealth = exports.closeRedis = exports.initializeRedis = exports.RateLimitService = exports.SessionService = exports.CacheService = exports.realtimeRedis = exports.queueRedis = exports.sessionRedis = exports.redisClient = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const logger_1 = require("@/utils/logger");
/**
 * Base Redis Configuration
 */
const baseRedisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB || '0', 10),
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    keepAlive: 30000,
    family: 4,
    connectTimeout: 10000,
    commandTimeout: 5000
};
/**
 * Primary Redis Client for general caching and sessions
 */
exports.redisClient = new ioredis_1.default({
    ...baseRedisConfig,
    db: 0,
    keyPrefix: 'expert_near:cache:',
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        logger_1.logger.warn(`Redis cache connection attempt ${times}, retrying in ${delay}ms`);
        return delay;
    }
});
/**
 * Session Redis Client for user sessions
 */
exports.sessionRedis = new ioredis_1.default({
    ...baseRedisConfig,
    db: 1,
    keyPrefix: 'expert_near:session:',
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        logger_1.logger.warn(`Redis session connection attempt ${times}, retrying in ${delay}ms`);
        return delay;
    }
});
/**
 * Queue Redis Client for background jobs
 */
exports.queueRedis = new ioredis_1.default({
    ...baseRedisConfig,
    db: 2,
    keyPrefix: 'expert_near:queue:',
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        logger_1.logger.warn(`Redis queue connection attempt ${times}, retrying in ${delay}ms`);
        return delay;
    }
});
/**
 * Real-time Redis Client for Socket.IO and live features
 */
exports.realtimeRedis = new ioredis_1.default({
    ...baseRedisConfig,
    db: 3,
    keyPrefix: 'expert_near:realtime:',
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        logger_1.logger.warn(`Redis realtime connection attempt ${times}, retrying in ${delay}ms`);
        return delay;
    }
});
/**
 * Premium Cache Service Class
 */
class CacheService {
    static instance;
    client;
    constructor() {
        this.client = exports.redisClient;
    }
    static getInstance() {
        if (!CacheService.instance) {
            CacheService.instance = new CacheService();
        }
        return CacheService.instance;
    }
    /**
     * Set cache with TTL
     */
    async set(key, value, ttlSeconds = 3600) {
        try {
            const serializedValue = JSON.stringify(value);
            await this.client.setex(key, ttlSeconds, serializedValue);
            logger_1.logger.debug(`Cache set: ${key} (TTL: ${ttlSeconds}s)`);
        }
        catch (error) {
            logger_1.logger.error(`Cache set error for key ${key}:`, error);
            throw error;
        }
    }
    /**
     * Get cached value
     */
    async get(key) {
        try {
            const value = await this.client.get(key);
            if (!value) {
                logger_1.logger.debug(`Cache miss: ${key}`);
                return null;
            }
            logger_1.logger.debug(`Cache hit: ${key}`);
            return JSON.parse(value);
        }
        catch (error) {
            logger_1.logger.error(`Cache get error for key ${key}:`, error);
            return null;
        }
    }
    /**
     * Delete cache entry
     */
    async delete(key) {
        try {
            await this.client.del(key);
            logger_1.logger.debug(`Cache deleted: ${key}`);
        }
        catch (error) {
            logger_1.logger.error(`Cache delete error for key ${key}:`, error);
        }
    }
    /**
     * Delete multiple cache entries by pattern
     */
    async deletePattern(pattern) {
        try {
            const keys = await this.client.keys(`*${pattern}*`);
            if (keys.length > 0) {
                await this.client.del(...keys);
                logger_1.logger.debug(`Cache pattern deleted: ${pattern} (${keys.length} keys)`);
            }
        }
        catch (error) {
            logger_1.logger.error(`Cache pattern delete error for ${pattern}:`, error);
        }
    }
    /**
     * Check if key exists
     */
    async exists(key) {
        try {
            const result = await this.client.exists(key);
            return result === 1;
        }
        catch (error) {
            logger_1.logger.error(`Cache exists check error for key ${key}:`, error);
            return false;
        }
    }
    /**
     * Set cache with hash structure
     */
    async hset(key, field, value, ttlSeconds) {
        try {
            const serializedValue = JSON.stringify(value);
            await this.client.hset(key, field, serializedValue);
            if (ttlSeconds) {
                await this.client.expire(key, ttlSeconds);
            }
            logger_1.logger.debug(`Hash cache set: ${key}.${field}`);
        }
        catch (error) {
            logger_1.logger.error(`Hash cache set error for ${key}.${field}:`, error);
            throw error;
        }
    }
    /**
     * Get hash field value
     */
    async hget(key, field) {
        try {
            const value = await this.client.hget(key, field);
            if (!value) {
                return null;
            }
            return JSON.parse(value);
        }
        catch (error) {
            logger_1.logger.error(`Hash cache get error for ${key}.${field}:`, error);
            return null;
        }
    }
    /**
     * Get all hash fields
     */
    async hgetall(key) {
        try {
            const result = await this.client.hgetall(key);
            if (!result || Object.keys(result).length === 0) {
                return null;
            }
            const parsed = {};
            for (const [field, value] of Object.entries(result)) {
                parsed[field] = JSON.parse(value);
            }
            return parsed;
        }
        catch (error) {
            logger_1.logger.error(`Hash cache getall error for key ${key}:`, error);
            return null;
        }
    }
}
exports.CacheService = CacheService;
/**
 * Session Management Service
 */
class SessionService {
    static instance;
    client;
    constructor() {
        this.client = exports.sessionRedis;
    }
    static getInstance() {
        if (!SessionService.instance) {
            SessionService.instance = new SessionService();
        }
        return SessionService.instance;
    }
    /**
     * Create user session
     */
    async createSession(userId, sessionData, ttlSeconds = 86400) {
        try {
            const sessionId = `session_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const sessionKey = `user:${userId}:session:${sessionId}`;
            const sessionInfo = {
                ...sessionData,
                userId,
                sessionId,
                createdAt: new Date().toISOString(),
                lastActivity: new Date().toISOString()
            };
            await this.client.setex(sessionKey, ttlSeconds, JSON.stringify(sessionInfo));
            // Track active sessions for user
            await this.client.sadd(`user:${userId}:active_sessions`, sessionId);
            await this.client.expire(`user:${userId}:active_sessions`, ttlSeconds);
            logger_1.logger.debug(`Session created for user ${userId}: ${sessionId}`);
            return sessionId;
        }
        catch (error) {
            logger_1.logger.error(`Session creation error for user ${userId}:`, error);
            throw error;
        }
    }
    /**
     * Get session data
     */
    async getSession(userId, sessionId) {
        try {
            const sessionKey = `user:${userId}:session:${sessionId}`;
            const sessionData = await this.client.get(sessionKey);
            if (!sessionData) {
                return null;
            }
            const session = JSON.parse(sessionData);
            // Update last activity
            session.lastActivity = new Date().toISOString();
            await this.client.setex(sessionKey, 86400, JSON.stringify(session));
            return session;
        }
        catch (error) {
            logger_1.logger.error(`Session get error for user ${userId}, session ${sessionId}:`, error);
            return null;
        }
    }
    /**
     * Destroy session
     */
    async destroySession(userId, sessionId) {
        try {
            const sessionKey = `user:${userId}:session:${sessionId}`;
            await this.client.del(sessionKey);
            await this.client.srem(`user:${userId}:active_sessions`, sessionId);
            logger_1.logger.debug(`Session destroyed for user ${userId}: ${sessionId}`);
        }
        catch (error) {
            logger_1.logger.error(`Session destroy error for user ${userId}, session ${sessionId}:`, error);
        }
    }
    /**
     * Destroy all user sessions
     */
    async destroyAllUserSessions(userId) {
        try {
            const activeSessionsKey = `user:${userId}:active_sessions`;
            const sessionIds = await this.client.smembers(activeSessionsKey);
            if (sessionIds.length > 0) {
                const sessionKeys = sessionIds.map(id => `user:${userId}:session:${id}`);
                await this.client.del(...sessionKeys);
                await this.client.del(activeSessionsKey);
                logger_1.logger.debug(`All sessions destroyed for user ${userId} (${sessionIds.length} sessions)`);
            }
        }
        catch (error) {
            logger_1.logger.error(`Destroy all sessions error for user ${userId}:`, error);
        }
    }
}
exports.SessionService = SessionService;
/**
 * Rate Limiting Service
 */
class RateLimitService {
    static instance;
    client;
    constructor() {
        this.client = exports.redisClient;
    }
    static getInstance() {
        if (!RateLimitService.instance) {
            RateLimitService.instance = new RateLimitService();
        }
        return RateLimitService.instance;
    }
    /**
     * Check and increment rate limit
     */
    async checkRateLimit(key, maxRequests = 100, windowSeconds = 3600) {
        try {
            const current = await this.client.incr(key);
            if (current === 1) {
                await this.client.expire(key, windowSeconds);
            }
            const ttl = await this.client.ttl(key);
            const resetTime = Date.now() + (ttl * 1000);
            return {
                allowed: current <= maxRequests,
                remaining: Math.max(0, maxRequests - current),
                resetTime
            };
        }
        catch (error) {
            logger_1.logger.error(`Rate limit check error for key ${key}:`, error);
            // Allow request on error
            return {
                allowed: true,
                remaining: maxRequests - 1,
                resetTime: Date.now() + (windowSeconds * 1000)
            };
        }
    }
}
exports.RateLimitService = RateLimitService;
/**
 * Initialize Redis connections
 */
const initializeRedis = async () => {
    try {
        logger_1.logger.info('🔄 Initializing Redis connections...');
        // Connect all Redis clients
        await Promise.all([
            exports.redisClient.connect(),
            exports.sessionRedis.connect(),
            exports.queueRedis.connect(),
            exports.realtimeRedis.connect()
        ]);
        // Test connections
        await exports.redisClient.ping();
        await exports.sessionRedis.ping();
        await exports.queueRedis.ping();
        await exports.realtimeRedis.ping();
        logger_1.logger.info('✅ All Redis connections established successfully');
        logger_1.logger.info(`🏠 Cache DB: ${exports.redisClient.options.db}`);
        logger_1.logger.info(`👤 Session DB: ${exports.sessionRedis.options.db}`);
        logger_1.logger.info(`📋 Queue DB: ${exports.queueRedis.options.db}`);
        logger_1.logger.info(`⚡ Realtime DB: ${exports.realtimeRedis.options.db}`);
        // Set up error handlers
        exports.redisClient.on('error', (error) => logger_1.logger.error('Redis Cache Error:', error));
        exports.sessionRedis.on('error', (error) => logger_1.logger.error('Redis Session Error:', error));
        exports.queueRedis.on('error', (error) => logger_1.logger.error('Redis Queue Error:', error));
        exports.realtimeRedis.on('error', (error) => logger_1.logger.error('Redis Realtime Error:', error));
        // Set up connect/disconnect handlers
        exports.redisClient.on('connect', () => logger_1.logger.info('Redis Cache connected'));
        exports.sessionRedis.on('connect', () => logger_1.logger.info('Redis Session connected'));
        exports.queueRedis.on('connect', () => logger_1.logger.info('Redis Queue connected'));
        exports.realtimeRedis.on('connect', () => logger_1.logger.info('Redis Realtime connected'));
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to initialize Redis connections:', error);
        throw new Error(`Redis connection failed: ${error}`);
    }
};
exports.initializeRedis = initializeRedis;
/**
 * Close all Redis connections
 */
const closeRedis = async () => {
    try {
        await Promise.all([
            exports.redisClient.quit(),
            exports.sessionRedis.quit(),
            exports.queueRedis.quit(),
            exports.realtimeRedis.quit()
        ]);
        logger_1.logger.info('✅ All Redis connections closed gracefully');
    }
    catch (error) {
        logger_1.logger.error('❌ Error closing Redis connections:', error);
        throw error;
    }
};
exports.closeRedis = closeRedis;
/**
 * Redis health check
 */
const checkRedisHealth = async () => {
    try {
        const [cacheInfo, sessionInfo, queueInfo, realtimeInfo] = await Promise.all([
            exports.redisClient.info('memory'),
            exports.sessionRedis.ping(),
            exports.queueRedis.ping(),
            exports.realtimeRedis.ping()
        ]);
        return {
            status: 'healthy',
            details: {
                cache: { connected: true, info: cacheInfo.split('\n')[1] },
                session: { connected: sessionInfo === 'PONG' },
                queue: { connected: queueInfo === 'PONG' },
                realtime: { connected: realtimeInfo === 'PONG' },
                host: exports.redisClient.options.host,
                port: exports.redisClient.options.port
            }
        };
    }
    catch (error) {
        logger_1.logger.error('Redis health check failed:', error);
        return {
            status: 'unhealthy',
            details: {
                error: error instanceof Error ? error.message : 'Unknown error',
                host: exports.redisClient.options.host,
                port: exports.redisClient.options.port
            }
        };
    }
};
exports.checkRedisHealth = checkRedisHealth;
// Initialize services
exports.cacheService = CacheService.getInstance();
exports.sessionService = SessionService.getInstance();
exports.rateLimitService = RateLimitService.getInstance();
//# sourceMappingURL=redis.js.map