/**
 * Expert Near - Premium Crypto Utilities
 * Secure cryptographic functions for passwords, tokens, and data protection
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { logger } from '@/utils/logger';

// Configuration
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');

/**
 * Hash password using bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  try {
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    return await bcrypt.hash(password, salt);
  } catch (error) {
    logger.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
};

/**
 * Compare password with hash
 */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    logger.error('Error comparing password:', error);
    return false;
  }
};

/**
 * Generate random code (for verification codes, etc.)
 */
export const generateRandomCode = (length: number = 6, numeric: boolean = true): string => {
  const characters = numeric ? '0123456789' : '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  
  return result;
};

/**
 * Generate secure random token
 */
export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate UUID v4
 */
export const generateUUID = (): string => {
  return crypto.randomUUID();
};

/**
 * Create SHA-256 hash
 */
export const createHash = (data: string): string => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Create HMAC signature
 */
export const createHMAC = (data: string, secret: string): string => {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
};

/**
 * Verify HMAC signature
 */
export const verifyHMAC = (data: string, signature: string, secret: string): boolean => {
  const expectedSignature = createHMAC(data, secret);
  return crypto.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
};

/**
 * Encrypt data using AES-256-GCM
 */
export const encrypt = (text: string, key?: string): { encrypted: string; iv: string; tag: string } => {
  try {
    const encryptionKey = key ? Buffer.from(key, 'hex') : Buffer.from(ENCRYPTION_KEY, 'hex');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(ENCRYPTION_ALGORITHM, encryptionKey);
    
    cipher.setAAD(Buffer.from('expert-near', 'utf8'));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex')
    };
  } catch (error) {
    logger.error('Error encrypting data:', error);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Decrypt data using AES-256-GCM
 */
export const decrypt = (encryptedData: { encrypted: string; iv: string; tag: string }, key?: string): string => {
  try {
    const encryptionKey = key ? Buffer.from(key, 'hex') : Buffer.from(ENCRYPTION_KEY, 'hex');
    const decipher = crypto.createDecipher(ENCRYPTION_ALGORITHM, encryptionKey);
    
    decipher.setAAD(Buffer.from('expert-near', 'utf8'));
    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    logger.error('Error decrypting data:', error);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Generate API key with prefix
 */
export const generateApiKey = (prefix: string = 'ek'): string => {
  const randomPart = crypto.randomBytes(24).toString('base64url');
  return `${prefix}_${randomPart}`;
};

/**
 * Generate secure session ID
 */
export const generateSessionId = (): string => {
  return crypto.randomBytes(32).toString('base64url');
};

/**
 * Generate file hash for integrity checking
 */
export const generateFileHash = (buffer: Buffer): string => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

/**
 * Generate checksum for file integrity
 */
export const generateChecksum = (buffer: Buffer): string => {
  return crypto.createHash('md5').update(buffer).digest('hex');
};

/**
 * Generate OTP (One-Time Password)
 */
export const generateOTP = (secret: string, window: number = 30): string => {
  const epoch = Math.floor(Date.now() / 1000);
  const time = Math.floor(epoch / window);
  
  const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'base32'));
  hmac.update(Buffer.from(time.toString(16).padStart(16, '0'), 'hex'));
  const hash = hmac.digest();
  
  const offset = hash[hash.length - 1] & 0xf;
  const code = ((hash[offset] & 0x7f) << 24) |
               ((hash[offset + 1] & 0xff) << 16) |
               ((hash[offset + 2] & 0xff) << 8) |
               (hash[offset + 3] & 0xff);
  
  return (code % 1000000).toString().padStart(6, '0');
};

/**
 * Verify OTP
 */
export const verifyOTP = (token: string, secret: string, window: number = 30, tolerance: number = 1): boolean => {
  const epoch = Math.floor(Date.now() / 1000);
  const currentTime = Math.floor(epoch / window);
  
  for (let i = -tolerance; i <= tolerance; i++) {
    const time = currentTime + i;
    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'base32'));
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

/**
 * Generate backup codes for 2FA
 */
export const generateBackupCodes = (count: number = 10): string[] => {
  const codes: string[] = [];
  
  for (let i = 0; i < count; i++) {
    const code = generateRandomCode(8, false).toUpperCase();
    // Format as XXXX-XXXX for readability
    const formattedCode = `${code.substring(0, 4)}-${code.substring(4, 8)}`;
    codes.push(formattedCode);
  }
  
  return codes;
};

/**
 * Generate QR code secret for TOTP
 */
export const generateTOTPSecret = (): string => {
  // Generate 32 random bytes and encode as base32
  const buffer = crypto.randomBytes(20);
  return buffer.toString('base64').replace(/=/g, '');
};

/**
 * Constant-time string comparison to prevent timing attacks
 */
export const timingSafeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) {
    return false;
  }
  
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

/**
 * Generate secure random integer within range
 */
export const randomInt = (min: number, max: number): number => {
  const range = max - min + 1;
  const randomBytes = crypto.randomBytes(4);
  const randomValue = randomBytes.readUInt32BE(0);
  return min + (randomValue % range);
};

/**
 * Generate device fingerprint
 */
export const generateDeviceFingerprint = (userAgent: string, ip: string, additionalData?: any): string => {
  const data = JSON.stringify({
    userAgent,
    ip: ip.split('.').slice(0, 3).join('.') + '.0', // Anonymize last octet
    additionalData
  });
  
  return createHash(data);
};

/**
 * Mask sensitive data for logging
 */
export const maskSensitiveData = (data: string, visibleChars: number = 4): string => {
  if (data.length <= visibleChars * 2) {
    return '*'.repeat(data.length);
  }
  
  const start = data.substring(0, visibleChars);
  const end = data.substring(data.length - visibleChars);
  const middle = '*'.repeat(data.length - visibleChars * 2);
  
  return start + middle + end;
};

/**
 * Generate referral code
 */
export const generateReferralCode = (userId: number): string => {
  const timestamp = Date.now().toString(36);
  const userHash = createHash(userId.toString()).substring(0, 4);
  const random = generateRandomCode(2, false);
  
  return (timestamp + userHash + random).toUpperCase();
};

/**
 * Validate referral code format
 */
export const validateReferralCode = (code: string): boolean => {
  return /^[A-Z0-9]{8}$/.test(code);
};

/**
 * Generate secure password with custom rules
 */
export const generateSecurePassword = (length: number = 16): string => {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '@$!%*?&';
  
  const allChars = lowercase + uppercase + numbers + symbols;
  
  let password = '';
  
  // Ensure at least one character from each category
  password += lowercase[randomInt(0, lowercase.length - 1)];
  password += uppercase[randomInt(0, uppercase.length - 1)];
  password += numbers[randomInt(0, numbers.length - 1)];
  password += symbols[randomInt(0, symbols.length - 1)];
  
  // Fill the rest randomly
  for (let i = 4; i < length; i++) {
    password += allChars[randomInt(0, allChars.length - 1)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

/**
 * Rate limiting token bucket
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number;
  
  constructor(
    private maxTokens: number,
    private refillRate: number // tokens per second
  ) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }
  
  consume(tokens: number = 1): boolean {
    this.refill();
    
    if (this.tokens >= tokens) {
      this.tokens -= tokens;
      return true;
    }
    
    return false;
  }
  
  private refill(): void {
    const now = Date.now();
    const timePassed = (now - this.lastRefill) / 1000;
    const tokensToAdd = Math.floor(timePassed * this.refillRate);
    
    this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }
  
  getTokens(): number {
    this.refill();
    return this.tokens;
  }
}