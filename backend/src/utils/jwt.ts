/**
 * Expert Near - JWT Utilities
 * JWT token management for authentication
 */

import jwt from 'jsonwebtoken';

export interface TokenPayload {
  userId: number;
  role: string;
  type: 'access' | 'refresh';
  sessionId?: string;
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// JWT Configuration
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'access-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh-secret-key';
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '1h';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';
const JWT_ISSUER = process.env.JWT_ISSUER || 'expert-near';
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || 'expert-near-users';

/**
 * Generate access and refresh token pair
 */
export const generateTokens = (userId: number, role: string, sessionId?: string): TokenPair => {
  try {
    const commonPayload = {
      userId,
      role,
      sessionId,
      iss: JWT_ISSUER,
      aud: JWT_AUDIENCE
    };

    // Generate access token
    const accessToken = jwt.sign(
      {
        ...commonPayload,
        type: 'access'
      },
      JWT_ACCESS_SECRET,
      {
        expiresIn: JWT_ACCESS_EXPIRES_IN,
        algorithm: 'HS256'
      }
    );

    // Generate refresh token
    const refreshToken = jwt.sign(
      {
        ...commonPayload,
        type: 'refresh'
      },
      JWT_REFRESH_SECRET,
      {
        expiresIn: JWT_REFRESH_EXPIRES_IN,
        algorithm: 'HS256'
      }
    );

    logger.debug(`Generated tokens for user ${userId} with role ${role}`);

    return {
      accessToken,
      refreshToken
    };

  } catch (error) {
    logger.error('Error generating tokens:', error);
    throw new Error('Failed to generate authentication tokens');
  }
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): TokenPayload | null => {
  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ['HS256']
    }) as TokenPayload;

    if (decoded.type !== 'access') {
      logger.warn('Invalid token type for access token verification');
      return null;
    }

    return decoded;

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      logger.debug('Access token verification failed:', error.message);
    } else {
      logger.error('Unexpected error verifying access token:', error);
    }
    return null;
  }
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = async (token: string): Promise<TokenPayload | null> => {
  try {
    // Check if token is blacklisted
    const isBlacklisted = await isTokenBlacklisted(token);
    if (isBlacklisted) {
      logger.debug('Refresh token is blacklisted');
      return null;
    }

    const decoded = jwt.verify(token, JWT_REFRESH_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ['HS256']
    }) as TokenPayload;

    if (decoded.type !== 'refresh') {
      logger.warn('Invalid token type for refresh token verification');
      return null;
    }

    return decoded;

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      logger.debug('Refresh token verification failed:', error.message);
    } else {
      logger.error('Unexpected error verifying refresh token:', error);
    }
    return null;
  }
};

/**
 * Extract token from Authorization header
 */
export const extractTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
};

/**
 * Blacklist a token (for logout/security)
 */
export const blacklistToken = async (token: string): Promise<void> => {
  try {
    // Decode token to get expiration time
    const decoded = jwt.decode(token) as TokenPayload;
    if (!decoded || !decoded.exp) {
      logger.warn('Cannot blacklist invalid token');
      return;
    }

    // Calculate TTL (time until expiration)
    const now = Math.floor(Date.now() / 1000);
    const ttl = decoded.exp - now;

    if (ttl > 0) {
      // Store token hash in Redis with TTL
      const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
      await redisClient.setex(`blacklist:${tokenHash}`, ttl, '1');
      logger.debug(`Token blacklisted with TTL ${ttl}s`);
    }

  } catch (error) {
    logger.error('Error blacklisting token:', error);
  }
};

/**
 * Check if token is blacklisted
 */
export const isTokenBlacklisted = async (token: string): Promise<boolean> => {
  try {
    const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
    const result = await redisClient.exists(`blacklist:${tokenHash}`);
    return result === 1;
  } catch (error) {
    logger.error('Error checking token blacklist:', error);
    return false; // Assume not blacklisted on error
  }
};

/**
 * Generate a secure token for password reset, email verification, etc.
 */
export const generateSecureToken = (length: number = 32): string => {
  return require('crypto').randomBytes(length).toString('hex');
};

/**
 * Decode token without verification (for getting user info from expired tokens)
 */
export const decodeTokenUnsafe = (token: string): TokenPayload | null => {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch (error) {
    logger.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Get token expiration time
 */
export const getTokenExpiration = (token: string): Date | null => {
  try {
    const decoded = jwt.decode(token) as TokenPayload;
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  } catch (error) {
    logger.error('Error getting token expiration:', error);
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const expiration = getTokenExpiration(token);
    if (!expiration) {
      return true;
    }
    return Date.now() >= expiration.getTime();
  } catch (error) {
    logger.error('Error checking token expiration:', error);
    return true; // Assume expired on error
  }
};

/**
 * Generate API key for service-to-service authentication
 */
export const generateApiKey = (serviceName: string): string => {
  const payload = {
    service: serviceName,
    type: 'api_key',
    iss: JWT_ISSUER,
    aud: 'expert-near-services'
  };

  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    algorithm: 'HS256'
    // No expiration for API keys
  });
};

/**
 * Verify API key
 */
export const verifyApiKey = (apiKey: string): { service: string } | null => {
  try {
    const decoded = jwt.verify(apiKey, JWT_ACCESS_SECRET, {
      issuer: JWT_ISSUER,
      audience: 'expert-near-services',
      algorithms: ['HS256']
    }) as any;

    if (decoded.type !== 'api_key') {
      return null;
    }

    return { service: decoded.service };

  } catch (error) {
    logger.debug('API key verification failed:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
};

/**
 * Clean up expired blacklisted tokens (run periodically)
 */
export const cleanupExpiredTokens = async (): Promise<void> => {
  try {
    // This is handled automatically by Redis TTL, but we can add additional cleanup logic here
    logger.debug('Token cleanup completed (handled by Redis TTL)');
  } catch (error) {
    logger.error('Error during token cleanup:', error);
  }
};

/**
 * Get token statistics for monitoring
 */
export const getTokenStats = async (): Promise<{
  blacklistedTokens: number;
  memoryUsage: string;
}> => {
  try {
    // Get count of blacklisted tokens
    const blacklistKeys = await redisClient.keys('blacklist:*');
    const blacklistedTokens = blacklistKeys.length;

    // Get Redis memory usage for token storage
    const info = await redisClient.info('memory');
    const memoryMatch = info.match(/used_memory_human:(.+)/);
    const memoryUsage = memoryMatch ? memoryMatch[1].trim() : 'unknown';

    return {
      blacklistedTokens,
      memoryUsage
    };

  } catch (error) {
    logger.error('Error getting token stats:', error);
    return {
      blacklistedTokens: 0,
      memoryUsage: 'unknown'
    };
  }
};