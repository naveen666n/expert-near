export declare enum OTPType {
    EMAIL_VERIFICATION = "email_verification",
    PASSWORD_RESET = "password_reset",
    MOBILE_VERIFICATION = "mobile_verification"
}
export declare enum OTPStatus {
    PENDING = "pending",
    VERIFIED = "verified",
    EXPIRED = "expired"
}
export declare class OTP {
    id: number;
    email: string;
    otp_code: string;
    type: OTPType;
    status: OTPStatus;
    expires_at: Date;
    attempts: number;
    user_id?: number;
    created_at: Date;
    get isExpired(): boolean;
    get isValid(): boolean;
    static generateOTPCode(): string;
    static createWithExpiration(email: string, type: OTPType, expirationMinutes: number | undefined, userId: number): Partial<OTP>;
}
