/**
 * Expert Near - Premium Authentication Controller
 * Comprehensive authentication system with advanced security features
 */
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types/express';
export declare class AuthController {
    private userRepository;
    /**
     * Register new user account
     */
    register: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Login user with email and password
     */
    login: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Logout user and invalidate tokens
     */
    logout: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Refresh access token using refresh token
     */
    refreshToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Verify email address with code
     */
    verifyEmail: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Resend email verification code
     */
    resendVerification: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Request password reset
     */
    forgotPassword: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Reset password with token
     */
    resetPassword: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Change password for authenticated user
     */
    changePassword: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get current user profile
     */
    getCurrentUser: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    googleAuth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    googleCallback: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    facebookAuth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    facebookCallback: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    appleAuth: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    appleCallback: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    deactivateAccount: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    reactivateAccount: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    enableTwoFactor: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    verifyTwoFactor: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    disableTwoFactor: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getBackupCodes: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getActiveSessions: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    terminateSession: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    terminateAllSessions: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getLoginHistory: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    getDevices: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    registerDevice: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    removeDevice: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    impersonateUser: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
    stopImpersonation: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
}
