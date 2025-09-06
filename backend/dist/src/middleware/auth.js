"use strict";
/**
 * Expert Near - Authentication Middleware (Simplified)
 * Basic authentication and authorization middleware
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.expertOrAdmin = exports.adminOnly = exports.authorize = exports.optionalAuth = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const connection_1 = require("../database/connection");
const User_1 = require("../models/User");
const logger_1 = require("../utils/logger");
/**
 * Authentication middleware - verifies JWT token and sets user on request
 */
const authenticate = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer ')
            ? authHeader.substring(7)
            : null;
        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Access token is required',
                code: 'TOKEN_MISSING'
            });
            return;
        }
        // Verify token
        const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key';
        const decoded = jsonwebtoken_1.default.verify(token, jwtSecret);
        if (!decoded || !decoded.userId) {
            res.status(401).json({
                success: false,
                message: 'Invalid token',
                code: 'TOKEN_INVALID'
            });
            return;
        }
        // Get user from database
        const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
        const user = await userRepository.findOne({
            where: { id: decoded.userId }
        });
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'User not found',
                code: 'USER_NOT_FOUND'
            });
            return;
        }
        // Set user on request
        req.user = user;
        next();
    }
    catch (error) {
        logger_1.logger.error('Authentication error:', error);
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({
                success: false,
                message: 'Invalid token',
                code: 'TOKEN_INVALID'
            });
            return;
        }
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            res.status(401).json({
                success: false,
                message: 'Token expired',
                code: 'TOKEN_EXPIRED'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Authentication failed',
            code: 'AUTH_ERROR'
        });
    }
};
exports.authenticate = authenticate;
/**
 * Optional authentication middleware - doesn't fail if no token
 */
const optionalAuth = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.startsWith('Bearer ')
            ? authHeader.substring(7)
            : null;
        if (!token) {
            next();
            return;
        }
        const jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key';
        const decoded = jsonwebtoken_1.default.verify(token, jwtSecret);
        if (decoded && decoded.userId) {
            const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
            const user = await userRepository.findOne({
                where: { id: decoded.userId }
            });
            if (user) {
                req.user = user;
            }
        }
        next();
    }
    catch (error) {
        // For optional auth, we don't fail on errors
        next();
    }
};
exports.optionalAuth = optionalAuth;
/**
 * Authorization middleware - checks user role
 */
const authorize = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required',
                code: 'AUTH_REQUIRED'
            });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions',
                code: 'INSUFFICIENT_PERMISSIONS'
            });
            return;
        }
        next();
    };
};
exports.authorize = authorize;
/**
 * Admin only middleware
 */
exports.adminOnly = (0, exports.authorize)(['admin']);
/**
 * Expert or admin middleware
 */
exports.expertOrAdmin = (0, exports.authorize)(['expert', 'admin']);
//# sourceMappingURL=auth.js.map