/**
 * Expert Near - Authentication Middleware (Simplified)
 * Basic authentication and authorization middleware
 */
import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
interface AuthenticatedRequest extends Request {
    user?: User;
}
/**
 * Authentication middleware - verifies JWT token and sets user on request
 */
export declare const authenticate: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Optional authentication middleware - doesn't fail if no token
 */
export declare const optionalAuth: (req: AuthenticatedRequest, _res: Response, next: NextFunction) => Promise<void>;
/**
 * Authorization middleware - checks user role
 */
export declare const authorize: (roles: string[]) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * Admin only middleware
 */
export declare const adminOnly: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * Expert or admin middleware
 */
export declare const expertOrAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
export {};
