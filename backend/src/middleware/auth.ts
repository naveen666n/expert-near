/**
 * Expert Near - Premium Authentication Middleware
 * Comprehensive authentication and authorization middleware
 */

import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '@/database/connection';
import { User, UserRole, UserStatus } from '@/models/User';
import { verifyAccessToken, extractTokenFromHeader } from '@/utils/jwt';
import { sessionService } from '@/config/redis';
import { logger } from '@/utils/logger';
import { AuthenticatedRequest } from '@/types/express';

/**
 * Authentication middleware - verifies JWT token and sets user on request
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token is required',
        code: 'TOKEN_MISSING'
      });
      return;
    }

    // Verify token
    const decoded = verifyAccessToken(token);
    if (!decoded) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired access token',
        code: 'TOKEN_INVALID'
      });
      return;
    }

    // Get user from database
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
      relations: ['expert_profile']
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'User not found',
        code: 'USER_NOT_FOUND'
      });
      return;
    }

    // Check if user account is active
    if (user.status === UserStatus.SUSPENDED) {
      res.status(403).json({
        success: false,
        message: 'Account is suspended',
        code: 'ACCOUNT_SUSPENDED'
      });
      return;
    }

    if (user.status === UserStatus.INACTIVE) {
      res.status(403).json({
        success: false,
        message: 'Account is inactive',
        code: 'ACCOUNT_INACTIVE'
      });
      return;
    }

    // Verify session if session ID is present in token
    if (decoded.sessionId) {
      const session = await sessionService.getSession(user.id, decoded.sessionId);
      if (!session) {
        res.status(401).json({
          success: false,
          message: 'Session expired or invalid',
          code: 'SESSION_INVALID'
        });
        return;
      }
      req.sessionId = decoded.sessionId;
    }

    // Set user on request object
    req.user = user;
    req.userRole = user.role;

    next();

  } catch (error) {
    logger.error('Authentication middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during authentication',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * Optional authentication middleware - sets user if token is valid, but doesn't require it
 */
export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      next();
      return;
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      next();
      return;
    }

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
      relations: ['expert_profile']
    });

    if (user && user.status === UserStatus.ACTIVE) {
      req.user = user;
      req.userRole = user.role;
      if (decoded.sessionId) {
        req.sessionId = decoded.sessionId;
      }
    }

    next();

  } catch (error) {
    logger.error('Optional authentication error:', error);
    next(); // Continue without authentication
  }
};

/**
 * Role-based authorization middleware
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTHENTICATION_REQUIRED'
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS',
        required_roles: allowedRoles,
        user_role: req.user.role
      });
      return;
    }

    next();
  };
};

/**
 * Admin only middleware
 */
export const adminOnly = authorize(UserRole.ADMIN);

/**
 * Expert only middleware
 */
export const expertOnly = authorize(UserRole.EXPERT);

/**
 * Customer only middleware
 */
export const customerOnly = authorize(UserRole.CUSTOMER);

/**
 * Expert or Admin middleware
 */
export const expertOrAdmin = authorize(UserRole.EXPERT, UserRole.ADMIN);

/**
 * Customer or Admin middleware
 */
export const customerOrAdmin = authorize(UserRole.CUSTOMER, UserRole.ADMIN);

/**
 * Require verified account middleware
 */
export const requireVerified = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
      code: 'AUTHENTICATION_REQUIRED'
    });
    return;
  }

  if (!req.user.is_verified) {
    res.status(403).json({
      success: false,
      message: 'Account verification required',
      code: 'VERIFICATION_REQUIRED',
      verification_status: {
        email_verified: req.user.email_verified,
        phone_verified: req.user.phone_verified
      }
    });
    return;
  }

  next();
};

/**
 * Require email verification middleware
 */
export const requireEmailVerified = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
      code: 'AUTHENTICATION_REQUIRED'
    });
    return;
  }

  if (!req.user.email_verified) {
    res.status(403).json({
      success: false,
      message: 'Email verification required',
      code: 'EMAIL_VERIFICATION_REQUIRED'
    });
    return;
  }

  next();
};

/**
 * Own resource only middleware - ensures user can only access their own resources
 */
export const ownResourceOnly = (userIdParam: string = 'userId') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTHENTICATION_REQUIRED'
      });
      return;
    }

    const resourceUserId = parseInt(req.params[userIdParam]);
    
    if (isNaN(resourceUserId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid user ID parameter',
        code: 'INVALID_USER_ID'
      });
      return;
    }

    // Admin can access any resource
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    // User can only access their own resources
    if (req.user.id !== resourceUserId) {
      res.status(403).json({
        success: false,
        message: 'Access denied - you can only access your own resources',
        code: 'ACCESS_DENIED'
      });
      return;
    }

    next();
  };
};

/**
 * Premium user middleware - requires active premium subscription
 */
export const requirePremium = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
      code: 'AUTHENTICATION_REQUIRED'
    });
    return;
  }

  const isPremiumActive = req.user.is_premium && 
    (!req.user.premium_expires_at || req.user.premium_expires_at > new Date());

  if (!isPremiumActive) {
    res.status(403).json({
      success: false,
      message: 'Premium subscription required',
      code: 'PREMIUM_REQUIRED',
      upgrade_url: `${process.env.FRONTEND_URL}/upgrade`
    });
    return;
  }

  next();
};

/**
 * Rate limiting per user middleware
 */
export const rateLimitPerUser = (maxRequests: number, windowMinutes: number) => {
  const requestCounts = new Map<number, { count: number; windowStart: number }>();

  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next();
      return;
    }

    const userId = req.user.id;
    const now = Date.now();
    const windowMs = windowMinutes * 60 * 1000;
    const windowStart = Math.floor(now / windowMs) * windowMs;

    const userLimit = requestCounts.get(userId);
    
    if (!userLimit || userLimit.windowStart < windowStart) {
      requestCounts.set(userId, { count: 1, windowStart });
      next();
      return;
    }

    if (userLimit.count >= maxRequests) {
      const resetTime = windowStart + windowMs;
      const retryAfter = Math.ceil((resetTime - now) / 1000);

      res.status(429).json({
        success: false,
        message: `Too many requests. Limit: ${maxRequests} per ${windowMinutes} minutes`,
        code: 'RATE_LIMIT_EXCEEDED',
        retry_after_seconds: retryAfter,
        limit: maxRequests,
        window_minutes: windowMinutes
      });
      return;
    }

    userLimit.count++;
    next();
  };
};

/**
 * Feature flag middleware - checks if user has access to specific feature
 */
export const requireFeature = (featureName: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTHENTICATION_REQUIRED'
      });
      return;
    }

    // TODO: Implement feature flag checking
    // This would typically check against a feature flag service or user preferences
    const hasFeature = true; // Placeholder

    if (!hasFeature) {
      res.status(403).json({
        success: false,
        message: `Feature '${featureName}' is not available for your account`,
        code: 'FEATURE_NOT_AVAILABLE',
        feature: featureName
      });
      return;
    }

    next();
  };
};

/**
 * API key authentication middleware for service-to-service calls
 */
export const authenticateApiKey = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        message: 'API key is required',
        code: 'API_KEY_MISSING'
      });
      return;
    }

    // TODO: Implement API key verification
    // This would typically verify against stored API keys
    const isValidKey = apiKey === process.env.INTERNAL_API_KEY;

    if (!isValidKey) {
      res.status(401).json({
        success: false,
        message: 'Invalid API key',
        code: 'API_KEY_INVALID'
      });
      return;
    }

    next();

  } catch (error) {
    logger.error('API key authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during API key authentication',
      code: 'API_KEY_ERROR'
    });
  }
};

/**
 * Development only middleware - only allows access in development environment
 */
export const devOnly = (req: Request, res: Response, next: NextFunction): void => {
  if (process.env.NODE_ENV !== 'development') {
    res.status(404).json({
      success: false,
      message: 'Endpoint not found',
      code: 'NOT_FOUND'
    });
    return;
  }

  next();
};