"use strict";
/**
 * Expert Near - Premium Crypto Utilities
 * Secure cryptographic functions for passwords, tokens, and data protection
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenBucket = exports.generateSecurePassword = exports.validateReferralCode = exports.generateReferralCode = exports.maskSensitiveData = exports.generateDeviceFingerprint = exports.randomInt = exports.timingSafeEqual = exports.generateTOTPSecret = exports.generateBackupCodes = exports.verifyOTP = exports.generateOTP = exports.generateChecksum = exports.generateFileHash = exports.generateSessionId = exports.generateApiKey = exports.decrypt = exports.encrypt = exports.verifyHMAC = exports.createHMAC = exports.createHash = exports.generateUUID = exports.generateSecureToken = exports.generateRandomCode = exports.comparePassword = exports.hashPassword = void 0;
const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const logger_1 = require("@/utils/logger");
// Configuration
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto_1.default.randomBytes(32).toString('hex');
/**
 * Hash password using bcrypt
 */
const hashPassword = async (password) => {
    try {
        const salt = await bcryptjs_1.default.genSalt(BCRYPT_ROUNDS);
        return await bcryptjs_1.default.hash(password, salt);
    }
    catch (error) {
        logger_1.logger.error('Error hashing password:', error);
        throw new Error('Failed to hash password');
    }
};
exports.hashPassword = hashPassword;
/**
 * Compare password with hash
 */
const comparePassword = async (password, hash) => {
    try {
        return await bcryptjs_1.default.compare(password, hash);
    }
    catch (error) {
        logger_1.logger.error('Error comparing password:', error);
        return false;
    }
};
exports.comparePassword = comparePassword;
/**
 * Generate random code (for verification codes, etc.)
 */
const generateRandomCode = (length = 6, numeric = true) => {
    const characters = numeric ? '0123456789' : '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};
exports.generateRandomCode = generateRandomCode;
/**
 * Generate secure random token
 */
const generateSecureToken = (length = 32) => {
    return crypto_1.default.randomBytes(length).toString('hex');
};
exports.generateSecureToken = generateSecureToken;
/**
 * Generate UUID v4
 */
const generateUUID = () => {
    return crypto_1.default.randomUUID();
};
exports.generateUUID = generateUUID;
/**
 * Create SHA-256 hash
 */
const createHash = (data) => {
    return crypto_1.default.createHash('sha256').update(data).digest('hex');
};
exports.createHash = createHash;
/**
 * Create HMAC signature
 */
const createHMAC = (data, secret) => {
    return crypto_1.default.createHmac('sha256', secret).update(data).digest('hex');
};
exports.createHMAC = createHMAC;
/**
 * Verify HMAC signature
 */
const verifyHMAC = (data, signature, secret) => {
    const expectedSignature = (0, exports.createHMAC)(data, secret);
    return crypto_1.default.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
};
exports.verifyHMAC = verifyHMAC;
/**
 * Encrypt data using AES-256-GCM
 */
const encrypt = (text, key) => {
    try {
        const encryptionKey = key ? Buffer.from(key, 'hex') : Buffer.from(ENCRYPTION_KEY, 'hex');
        const iv = crypto_1.default.randomBytes(16);
        const cipher = crypto_1.default.createCipher(ENCRYPTION_ALGORITHM, encryptionKey);
        cipher.setAAD(Buffer.from('expert-near', 'utf8'));
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const tag = cipher.getAuthTag();
        return {
            encrypted,
            iv: iv.toString('hex'),
            tag: tag.toString('hex')
        };
    }
    catch (error) {
        logger_1.logger.error('Error encrypting data:', error);
        throw new Error('Failed to encrypt data');
    }
};
exports.encrypt = encrypt;
/**
 * Decrypt data using AES-256-GCM
 */
const decrypt = (encryptedData, key) => {
    try {
        const encryptionKey = key ? Buffer.from(key, 'hex') : Buffer.from(ENCRYPTION_KEY, 'hex');
        const decipher = crypto_1.default.createDecipher(ENCRYPTION_ALGORITHM, encryptionKey);
        decipher.setAAD(Buffer.from('expert-near', 'utf8'));
        decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
        let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
    catch (error) {
        logger_1.logger.error('Error decrypting data:', error);
        throw new Error('Failed to decrypt data');
    }
};
exports.decrypt = decrypt;
/**
 * Generate API key with prefix
 */
const generateApiKey = (prefix = 'ek') => {
    const randomPart = crypto_1.default.randomBytes(24).toString('base64url');
    return `${prefix}_${randomPart}`;
};
exports.generateApiKey = generateApiKey;
/**
 * Generate secure session ID
 */
const generateSessionId = () => {
    return crypto_1.default.randomBytes(32).toString('base64url');
};
exports.generateSessionId = generateSessionId;
/**
 * Generate file hash for integrity checking
 */
const generateFileHash = (buffer) => {
    return crypto_1.default.createHash('sha256').update(buffer).digest('hex');
};
exports.generateFileHash = generateFileHash;
/**
 * Generate checksum for file integrity
 */
const generateChecksum = (buffer) => {
    return crypto_1.default.createHash('md5').update(buffer).digest('hex');
};
exports.generateChecksum = generateChecksum;
/**
 * Generate OTP (One-Time Password)
 */
const generateOTP = (secret, window = 30) => {
    const epoch = Math.floor(Date.now() / 1000);
    const time = Math.floor(epoch / window);
    const hmac = crypto_1.default.createHmac('sha1', Buffer.from(secret, 'hex'));
    hmac.update(Buffer.from(time.toString(16).padStart(16, '0'), 'hex'));
    const hash = hmac.digest();
    const offset = hash[hash.length - 1] & 0xf;
    const code = ((hash[offset] & 0x7f) << 24) |
        ((hash[offset + 1] & 0xff) << 16) |
        ((hash[offset + 2] & 0xff) << 8) |
        (hash[offset + 3] & 0xff);
    return (code % 1000000).toString().padStart(6, '0');
};
exports.generateOTP = generateOTP;
/**
 * Verify OTP
 */
const verifyOTP = (token, secret, window = 30, tolerance = 1) => {
    const epoch = Math.floor(Date.now() / 1000);
    const currentTime = Math.floor(epoch / window);
    for (let i = -tolerance; i <= tolerance; i++) {
        const time = currentTime + i;
        const hmac = crypto_1.default.createHmac('sha1', Buffer.from(secret, 'hex'));
        hmac.update(Buffer.from(time.toString(16).padStart(16, '0'), 'hex'));
        const hash = hmac.digest();
        const offset = hash[hash.length - 1] & 0xf;
        const code = ((hash[offset] & 0x7f) << 24) |
            ((hash[offset + 1] & 0xff) << 16) |
            ((hash[offset + 2] & 0xff) << 8) |
            (hash[offset + 3] & 0xff);
        const otp = (code % 1000000).toString().padStart(6, '0');
        if (otp === token) {
            return true;
        }
    }
    return false;
};
exports.verifyOTP = verifyOTP;
/**
 * Generate backup codes for 2FA
 */
const generateBackupCodes = (count = 10) => {
    const codes = [];
    for (let i = 0; i < count; i++) {
        const code = (0, exports.generateRandomCode)(8, false).toUpperCase();
        // Format as XXXX-XXXX for readability
        const formattedCode = `${code.substring(0, 4)}-${code.substring(4, 8)}`;
        codes.push(formattedCode);
    }
    return codes;
};
exports.generateBackupCodes = generateBackupCodes;
/**
 * Generate QR code secret for TOTP
 */
const generateTOTPSecret = () => {
    // Generate 32 random bytes and encode as base32
    const buffer = crypto_1.default.randomBytes(20);
    return buffer.toString('base64').replace(/=/g, '');
};
exports.generateTOTPSecret = generateTOTPSecret;
/**
 * Constant-time string comparison to prevent timing attacks
 */
const timingSafeEqual = (a, b) => {
    if (a.length !== b.length) {
        return false;
    }
    return crypto_1.default.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};
exports.timingSafeEqual = timingSafeEqual;
/**
 * Generate secure random integer within range
 */
const randomInt = (min, max) => {
    const range = max - min + 1;
    const randomBytes = crypto_1.default.randomBytes(4);
    const randomValue = randomBytes.readUInt32BE(0);
    return min + (randomValue % range);
};
exports.randomInt = randomInt;
/**
 * Generate device fingerprint
 */
const generateDeviceFingerprint = (userAgent, ip, additionalData) => {
    const data = JSON.stringify({
        userAgent,
        ip: ip.split('.').slice(0, 3).join('.') + '.0', // Anonymize last octet
        additionalData
    });
    return (0, exports.createHash)(data);
};
exports.generateDeviceFingerprint = generateDeviceFingerprint;
/**
 * Mask sensitive data for logging
 */
const maskSensitiveData = (data, visibleChars = 4) => {
    if (data.length <= visibleChars * 2) {
        return '*'.repeat(data.length);
    }
    const start = data.substring(0, visibleChars);
    const end = data.substring(data.length - visibleChars);
    const middle = '*'.repeat(data.length - visibleChars * 2);
    return start + middle + end;
};
exports.maskSensitiveData = maskSensitiveData;
/**
 * Generate referral code
 */
const generateReferralCode = (userId) => {
    const timestamp = Date.now().toString(36);
    const userHash = (0, exports.createHash)(userId.toString()).substring(0, 4);
    const random = (0, exports.generateRandomCode)(2, false);
    return (timestamp + userHash + random).toUpperCase();
};
exports.generateReferralCode = generateReferralCode;
/**
 * Validate referral code format
 */
const validateReferralCode = (code) => {
    return /^[A-Z0-9]{8}$/.test(code);
};
exports.validateReferralCode = validateReferralCode;
/**
 * Generate secure password with custom rules
 */
const generateSecurePassword = (length = 16) => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '@$!%*?&';
    const allChars = lowercase + uppercase + numbers + symbols;
    let password = '';
    // Ensure at least one character from each category
    password += lowercase[(0, exports.randomInt)(0, lowercase.length - 1)];
    password += uppercase[(0, exports.randomInt)(0, uppercase.length - 1)];
    password += numbers[(0, exports.randomInt)(0, numbers.length - 1)];
    password += symbols[(0, exports.randomInt)(0, symbols.length - 1)];
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
        password += allChars[(0, exports.randomInt)(0, allChars.length - 1)];
    }
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};
exports.generateSecurePassword = generateSecurePassword;
/**
 * Rate limiting token bucket
 */
class TokenBucket {
    maxTokens;
    refillRate;
    tokens;
    lastRefill;
    constructor(maxTokens, refillRate // tokens per second
    ) {
        this.maxTokens = maxTokens;
        this.refillRate = refillRate;
        this.tokens = maxTokens;
        this.lastRefill = Date.now();
    }
    consume(tokens = 1) {
        this.refill();
        if (this.tokens >= tokens) {
            this.tokens -= tokens;
            return true;
        }
        return false;
    }
    refill() {
        const now = Date.now();
        const timePassed = (now - this.lastRefill) / 1000;
        const tokensToAdd = Math.floor(timePassed * this.refillRate);
        this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
        this.lastRefill = now;
    }
    getTokens() {
        this.refill();
        return this.tokens;
    }
}
exports.TokenBucket = TokenBucket;
//# sourceMappingURL=crypto.js.map