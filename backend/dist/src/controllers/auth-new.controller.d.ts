import { Request, Response } from 'express';
import { DataSource } from 'typeorm';
export declare class AuthController {
    private dataSource;
    constructor(dataSource: DataSource);
    /**
     * Register new user (Expert or Customer)
     */
    register: (req: Request, res: Response) => Promise<void>;
    /**
     * Verify email with OTP
     */
    verifyEmail: (req: Request, res: Response) => Promise<void>;
    /**
     * Login user
     */
    login: (req: Request, res: Response) => Promise<void>;
    /**
     * Resend OTP for email verification
     */
    resendOTP: (req: Request, res: Response) => Promise<void>;
    /**
     * Get current user profile
     */
    getProfile: (req: Request, res: Response) => Promise<void>;
}
