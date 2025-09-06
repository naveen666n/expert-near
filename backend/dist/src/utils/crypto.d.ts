/**
 * Expert Near - Premium Crypto Utilities
 * Secure cryptographic functions for passwords, tokens, and data protection
 */
/**
 * Hash password using bcrypt
 */
export declare const hashPassword: (password: string) => Promise<string>;
/**
 * Compare password with hash
 */
export declare const comparePassword: (password: string, hash: string) => Promise<boolean>;
/**
 * Generate random code (for verification codes, etc.)
 */
export declare const generateRandomCode: (length?: number, numeric?: boolean) => string;
/**
 * Generate secure random token
 */
export declare const generateSecureToken: (length?: number) => string;
/**
 * Generate UUID v4
 */
export declare const generateUUID: () => string;
/**
 * Create SHA-256 hash
 */
export declare const createHash: (data: string) => string;
/**
 * Create HMAC signature
 */
export declare const createHMAC: (data: string, secret: string) => string;
/**
 * Verify HMAC signature
 */
export declare const verifyHMAC: (data: string, signature: string, secret: string) => boolean;
/**
 * Encrypt data using AES-256-GCM
 */
export declare const encrypt: (text: string, key?: string) => {
    encrypted: string;
    iv: string;
    tag: string;
};
/**
 * Decrypt data using AES-256-GCM
 */
export declare const decrypt: (encryptedData: {
    encrypted: string;
    iv: string;
    tag: string;
}, key?: string) => string;
/**
 * Generate API key with prefix
 */
export declare const generateApiKey: (prefix?: string) => string;
/**
 * Generate secure session ID
 */
export declare const generateSessionId: () => string;
/**
 * Generate file hash for integrity checking
 */
export declare const generateFileHash: (buffer: Buffer) => string;
/**
 * Generate checksum for file integrity
 */
export declare const generateChecksum: (buffer: Buffer) => string;
/**
 * Generate OTP (One-Time Password)
 */
export declare const generateOTP: (secret: string, window?: number) => string;
/**
 * Verify OTP
 */
export declare const verifyOTP: (token: string, secret: string, window?: number, tolerance?: number) => boolean;
/**
 * Generate backup codes for 2FA
 */
export declare const generateBackupCodes: (count?: number) => string[];
/**
 * Generate QR code secret for TOTP
 */
export declare const generateTOTPSecret: () => string;
/**
 * Constant-time string comparison to prevent timing attacks
 */
export declare const timingSafeEqual: (a: string, b: string) => boolean;
/**
 * Generate secure random integer within range
 */
export declare const randomInt: (min: number, max: number) => number;
/**
 * Generate device fingerprint
 */
export declare const generateDeviceFingerprint: (userAgent: string, ip: string, additionalData?: any) => string;
/**
 * Mask sensitive data for logging
 */
export declare const maskSensitiveData: (data: string, visibleChars?: number) => string;
/**
 * Generate referral code
 */
export declare const generateReferralCode: (userId: number) => string;
/**
 * Validate referral code format
 */
export declare const validateReferralCode: (code: string) => boolean;
/**
 * Generate secure password with custom rules
 */
export declare const generateSecurePassword: (length?: number) => string;
/**
 * Rate limiting token bucket
 */
export declare class TokenBucket {
    private maxTokens;
    private refillRate;
    private tokens;
    private lastRefill;
    constructor(maxTokens: number, refillRate: number);
    consume(tokens?: number): boolean;
    private refill;
    getTokens(): number;
}
