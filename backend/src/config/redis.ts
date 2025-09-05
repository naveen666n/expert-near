/**
 * Expert Near - Premium Redis Configuration
 * Advanced caching, session management, and queue system for scalable architecture
 */

import Redis from 'ioredis';
import { logger } from '@/utils/logger';

/**
 * Premium Redis Configuration Interface
 */
interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  keyPrefix?: string;
  retryDelayOnFailover: number;
  maxRetriesPerRequest: number;
  lazyConnect: boolean;
  keepAlive: number;
  family: number;
  connectTimeout: number;
  commandTimeout: number;
}

/**
 * Base Redis Configuration
 */
const baseRedisConfig: RedisConfig = {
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
export const redisClient = new Redis({
  ...baseRedisConfig,
  db: 0,
  keyPrefix: 'expert_near:cache:',
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis cache connection attempt ${times}, retrying in ${delay}ms`);
    return delay;
  }
});

/**
 * Session Redis Client for user sessions
 */
export const sessionRedis = new Redis({
  ...baseRedisConfig,
  db: 1,
  keyPrefix: 'expert_near:session:',
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis session connection attempt ${times}, retrying in ${delay}ms`);
    return delay;
  }
});

/**
 * Queue Redis Client for background jobs
 */
export const queueRedis = new Redis({
  ...baseRedisConfig,
  db: 2,
  keyPrefix: 'expert_near:queue:',
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis queue connection attempt ${times}, retrying in ${delay}ms`);
    return delay;
  }
});

/**
 * Real-time Redis Client for Socket.IO and live features
 */
export const realtimeRedis = new Redis({
  ...baseRedisConfig,
  db: 3,
  keyPrefix: 'expert_near:realtime:',
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis realtime connection attempt ${times}, retrying in ${delay}ms`);
    return delay;
  }
});

/**
 * Premium Cache Service Class
 */
export class CacheService {
  private static instance: CacheService;
  private client: Redis;

  private constructor() {
    this.client = redisClient;
  }

  public static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /**
   * Set cache with TTL
   */
  async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.client.setex(key, ttlSeconds, serializedValue);
      logger.debug(`Cache set: ${key} (TTL: ${ttlSeconds}s)`);
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Get cached value
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      if (!value) {
        logger.debug(`Cache miss: ${key}`);
        return null;
      }
      logger.debug(`Cache hit: ${key}`);
      return JSON.parse(value);
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Delete cache entry
   */
  async delete(key: string): Promise<void> {
    try {
      await this.client.del(key);
      logger.debug(`Cache deleted: ${key}`);
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
    }
  }

  /**
   * Delete multiple cache entries by pattern
   */
  async deletePattern(pattern: string): Promise<void> {
    try {
      const keys = await this.client.keys(`*${pattern}*`);
      if (keys.length > 0) {
        await this.client.del(...keys);
        logger.debug(`Cache pattern deleted: ${pattern} (${keys.length} keys)`);
      }
    } catch (error) {
      logger.error(`Cache pattern delete error for ${pattern}:`, error);
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache exists check error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Set cache with hash structure
   */
  async hset(key: string, field: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.client.hset(key, field, serializedValue);
      
      if (ttlSeconds) {
        await this.client.expire(key, ttlSeconds);
      }
      
      logger.debug(`Hash cache set: ${key}.${field}`);
    } catch (error) {
      logger.error(`Hash cache set error for ${key}.${field}:`, error);
      throw error;
    }
  }

  /**
   * Get hash field value
   */
  async hget<T = any>(key: string, field: string): Promise<T | null> {
    try {
      const value = await this.client.hget(key, field);
      if (!value) {
        return null;
      }
      return JSON.parse(value);
    } catch (error) {
      logger.error(`Hash cache get error for ${key}.${field}:`, error);
      return null;
    }
  }

  /**
   * Get all hash fields
   */
  async hgetall<T = any>(key: string): Promise<Record<string, T> | null> {
    try {
      const result = await this.client.hgetall(key);
      if (!result || Object.keys(result).length === 0) {
        return null;
      }
      
      const parsed: Record<string, T> = {};
      for (const [field, value] of Object.entries(result)) {
        parsed[field] = JSON.parse(value);
      }
      
      return parsed;
    } catch (error) {
      logger.error(`Hash cache getall error for key ${key}:`, error);
      return null;
    }
  }
}

/**
 * Session Management Service
 */
export class SessionService {
  private static instance: SessionService;
  private client: Redis;

  private constructor() {
    this.client = sessionRedis;
  }

  public static getInstance(): SessionService {
    if (!SessionService.instance) {
      SessionService.instance = new SessionService();
    }
    return SessionService.instance;
  }

  /**
   * Create user session
   */
  async createSession(userId: number, sessionData: any, ttlSeconds: number = 86400): Promise<string> {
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
      
      logger.debug(`Session created for user ${userId}: ${sessionId}`);
      return sessionId;
    } catch (error) {
      logger.error(`Session creation error for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Get session data
   */
  async getSession(userId: number, sessionId: string): Promise<any | null> {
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
    } catch (error) {
      logger.error(`Session get error for user ${userId}, session ${sessionId}:`, error);
      return null;
    }
  }

  /**
   * Destroy session
   */
  async destroySession(userId: number, sessionId: string): Promise<void> {
    try {
      const sessionKey = `user:${userId}:session:${sessionId}`;
      await this.client.del(sessionKey);
      await this.client.srem(`user:${userId}:active_sessions`, sessionId);
      
      logger.debug(`Session destroyed for user ${userId}: ${sessionId}`);
    } catch (error) {
      logger.error(`Session destroy error for user ${userId}, session ${sessionId}:`, error);
    }
  }

  /**
   * Destroy all user sessions
   */
  async destroyAllUserSessions(userId: number): Promise<void> {
    try {
      const activeSessionsKey = `user:${userId}:active_sessions`;
      const sessionIds = await this.client.smembers(activeSessionsKey);
      
      if (sessionIds.length > 0) {
        const sessionKeys = sessionIds.map(id => `user:${userId}:session:${id}`);
        await this.client.del(...sessionKeys);
        await this.client.del(activeSessionsKey);
        
        logger.debug(`All sessions destroyed for user ${userId} (${sessionIds.length} sessions)`);
      }
    } catch (error) {
      logger.error(`Destroy all sessions error for user ${userId}:`, error);
    }
  }
}

/**
 * Rate Limiting Service
 */
export class RateLimitService {
  private static instance: RateLimitService;
  private client: Redis;

  private constructor() {
    this.client = redisClient;
  }

  public static getInstance(): RateLimitService {
    if (!RateLimitService.instance) {
      RateLimitService.instance = new RateLimitService();
    }
    return RateLimitService.instance;
  }

  /**
   * Check and increment rate limit
   */
  async checkRateLimit(
    key: string, 
    maxRequests: number = 100, 
    windowSeconds: number = 3600
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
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
    } catch (error) {
      logger.error(`Rate limit check error for key ${key}:`, error);
      // Allow request on error
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime: Date.now() + (windowSeconds * 1000)
      };
    }
  }
}

/**
 * Initialize Redis connections
 */
export const initializeRedis = async (): Promise<void> => {
  try {
    logger.info('🔄 Initializing Redis connections...');
    
    // Connect all Redis clients
    await Promise.all([
      redisClient.connect(),
      sessionRedis.connect(),
      queueRedis.connect(),
      realtimeRedis.connect()
    ]);
    
    // Test connections
    await redisClient.ping();
    await sessionRedis.ping();
    await queueRedis.ping();
    await realtimeRedis.ping();
    
    logger.info('✅ All Redis connections established successfully');
    logger.info(`🏠 Cache DB: ${redisClient.options.db}`);
    logger.info(`👤 Session DB: ${sessionRedis.options.db}`);
    logger.info(`📋 Queue DB: ${queueRedis.options.db}`);
    logger.info(`⚡ Realtime DB: ${realtimeRedis.options.db}`);
    
    // Set up error handlers
    redisClient.on('error', (error) => logger.error('Redis Cache Error:', error));
    sessionRedis.on('error', (error) => logger.error('Redis Session Error:', error));
    queueRedis.on('error', (error) => logger.error('Redis Queue Error:', error));
    realtimeRedis.on('error', (error) => logger.error('Redis Realtime Error:', error));
    
    // Set up connect/disconnect handlers
    redisClient.on('connect', () => logger.info('Redis Cache connected'));
    sessionRedis.on('connect', () => logger.info('Redis Session connected'));
    queueRedis.on('connect', () => logger.info('Redis Queue connected'));
    realtimeRedis.on('connect', () => logger.info('Redis Realtime connected'));
    
  } catch (error) {
    logger.error('❌ Failed to initialize Redis connections:', error);
    throw new Error(`Redis connection failed: ${error}`);
  }
};

/**
 * Close all Redis connections
 */
export const closeRedis = async (): Promise<void> => {
  try {
    await Promise.all([
      redisClient.quit(),
      sessionRedis.quit(),
      queueRedis.quit(),
      realtimeRedis.quit()
    ]);
    logger.info('✅ All Redis connections closed gracefully');
  } catch (error) {
    logger.error('❌ Error closing Redis connections:', error);
    throw error;
  }
};

/**
 * Redis health check
 */
export const checkRedisHealth = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  details: any;
}> => {
  try {
    const [cacheInfo, sessionInfo, queueInfo, realtimeInfo] = await Promise.all([
      redisClient.info('memory'),
      sessionRedis.ping(),
      queueRedis.ping(),
      realtimeRedis.ping()
    ]);
    
    return {
      status: 'healthy',
      details: {
        cache: { connected: true, info: cacheInfo.split('\n')[1] },
        session: { connected: sessionInfo === 'PONG' },
        queue: { connected: queueInfo === 'PONG' },
        realtime: { connected: realtimeInfo === 'PONG' },
        host: redisClient.options.host,
        port: redisClient.options.port
      }
    };
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return {
      status: 'unhealthy',
      details: {
        error: error instanceof Error ? error.message : 'Unknown error',
        host: redisClient.options.host,
        port: redisClient.options.port
      }
    };
  }
};

// Initialize services
export const cacheService = CacheService.getInstance();
export const sessionService = SessionService.getInstance();
export const rateLimitService = RateLimitService.getInstance();