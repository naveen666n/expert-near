export declare class EmailService {
    private static transporter;
    /**
     * Send OTP verification email
     */
    static sendOTPEmail(email: string, otpCode: string, userName?: string): Promise<void>;
    /**
     * Send welcome email after successful verification
     */
    static sendWelcomeEmail(email: string, userName: string, userRole: string): Promise<void>;
    /**
     * Test email configuration
     */
    static testEmailConfig(): Promise<boolean>;
}
