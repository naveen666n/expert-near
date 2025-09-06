import { User } from '../models/User';
export interface JWTPayload {
    userId: number;
    email: string;
    role: string;
    status: string;
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}
export declare class JWTService {
    private static ACCESS_SECRET;
    private static REFRESH_SECRET;
    private static ACCESS_EXPIRES_IN;
    private static REFRESH_EXPIRES_IN;
    /**
     * Generate access token
     */
    static generateAccessToken(user: User): string;
    /**
     * Generate refresh token
     */
    static generateRefreshToken(user: User): string;
    /**
     * Generate both tokens
     */
    static generateTokenPair(user: User): TokenPair;
    /**
     * Verify access token
     */
    static verifyAccessToken(token: string): JWTPayload;
    /**
     * Verify refresh token
     */
    static verifyRefreshToken(token: string): any;
    /**
     * Get token from Authorization header
     */
    static extractTokenFromHeader(authHeader?: string): string | null;
}
