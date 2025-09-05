import { Request, Response, NextFunction } from 'express';
import { JWTService } from '../utils/jwt-simple';
import { DataSource } from 'typeorm';
import { User, UserRole, UserStatus } from '../models/User';

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
        role: UserRole;
        status: UserStatus;
      };
    }
  }
}

export class AuthMiddleware {
  constructor(private dataSource: DataSource) {}

  /**
   * Verify JWT token and authenticate user
   */
  authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      const token = JWTService.extractTokenFromHeader(authHeader);

      if (!token) {
        res.status(401).json({
          success: false,
          message: 'Access token required',
          error: 'MISSING_TOKEN'
        });
        return;
      }

      // Verify token
      const payload = JWTService.verifyAccessToken(token);
      
      // Check if user still exists and is active
      const userRepo = this.dataSource.getRepository(User);
      const user = await userRepo.findOne({
        where: { id: payload.userId }
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found',
          error: 'USER_NOT_FOUND'
        });
        return;
      }

      if (user.status !== UserStatus.ACTIVE) {
        res.status(403).json({
          success: false,
          message: 'Account is not active',
          error: 'ACCOUNT_INACTIVE'
        });
        return;
      }

      // Attach user to request
      req.user = {
        userId: user.id,
        email: user.email,
        role: user.role,
        status: user.status
      };

      next();

    } catch (error) {
      console.error('Authentication error:', error);
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
        error: 'INVALID_TOKEN'
      });
    }
  };

  /**
   * Authorize specific roles
   */
  authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          error: 'NOT_AUTHENTICATED'
        });
        return;
      }

      if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          error: 'INSUFFICIENT_PERMISSIONS',
          required_roles: allowedRoles,
          user_role: req.user.role
        });
        return;
      }

      next();
    };
  };

  /**
   * Admin only access
   */
  adminOnly = this.authorize(UserRole.ADMIN);

  /**
   * Expert only access
   */
  expertOnly = this.authorize(UserRole.EXPERT);

  /**
   * Customer only access
   */
  customerOnly = this.authorize(UserRole.CUSTOMER);

  /**
   * Expert or Customer access (no admin)
   */
  userOnly = this.authorize(UserRole.EXPERT, UserRole.CUSTOMER);

  /**
   * Check if user owns resource (for user-specific endpoints)
   */
  checkOwnership = (userIdParam: string = 'userId') => {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          error: 'NOT_AUTHENTICATED'
        });
        return;
      }

      const resourceUserId = parseInt(req.params[userIdParam]);
      
      // Admin can access any resource
      if (req.user.role === UserRole.ADMIN) {
        next();
        return;
      }

      // User can only access their own resources
      if (req.user.userId !== resourceUserId) {
        res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your own resources.',
          error: 'OWNERSHIP_VIOLATION'
        });
        return;
      }

      next();
    };
  };

  /**
   * Optional authentication (user info if token provided, but not required)
   */
  optionalAuth = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      const token = JWTService.extractTokenFromHeader(authHeader);

      if (!token) {
        next(); // No token, but that's okay
        return;
      }

      // Try to verify token
      const payload = JWTService.verifyAccessToken(token);
      
      // Check if user exists
      const userRepo = this.dataSource.getRepository(User);
      const user = await userRepo.findOne({
        where: { id: payload.userId, status: UserStatus.ACTIVE }
      });

      if (user) {
        req.user = {
          userId: user.id,
          email: user.email,
          role: user.role,
          status: user.status
        };
      }

      next();

    } catch (error) {
      // Token invalid, but that's okay for optional auth
      next();
    }
  };
}