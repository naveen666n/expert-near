import { Request, Response, NextFunction } from 'express';
import { DataSource } from 'typeorm';
import { UserRole, UserStatus } from '../models/User';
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
export declare class AuthMiddleware {
    private dataSource;
    constructor(dataSource: DataSource);
    /**
     * Verify JWT token and authenticate user
     */
    authenticate: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Authorize specific roles
     */
    authorize: (...allowedRoles: UserRole[]) => (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Admin only access
     */
    adminOnly: (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Expert only access
     */
    expertOnly: (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Customer only access
     */
    customerOnly: (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Expert or Customer access (no admin)
     */
    userOnly: (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Check if user owns resource (for user-specific endpoints)
     */
    checkOwnership: (userIdParam?: string) => (req: Request, res: Response, next: NextFunction) => void;
    /**
     * Optional authentication (user info if token provided, but not required)
     */
    optionalAuth: (req: Request, _res: Response, next: NextFunction) => Promise<void>;
}
