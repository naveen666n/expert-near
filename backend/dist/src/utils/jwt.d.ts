/**
 * Expert Near - JWT Utilities (Simplified)
 * Basic JWT token management for authentication
 */
export interface TokenPayload {
    userId: string;
    email: string;
    role: string;
    iat?: number;
    exp?: number;
}
/**
 * Generate JWT access token
 */
export declare const generateToken: (payload: Omit<TokenPayload, "iat" | "exp">) => string;
/**
 * Verify JWT token
 */
export declare const verifyToken: (token: string) => TokenPayload;
/**
 * Extract token from Authorization header
 */
export declare const extractTokenFromHeader: (authHeader?: string) => string | null;
/**
 * Decode token without verification (for expired tokens)
 */
export declare const decodeToken: (token: string) => TokenPayload | null;
