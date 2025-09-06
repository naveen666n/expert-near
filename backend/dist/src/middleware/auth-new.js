"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthMiddleware = void 0;
const jwt_simple_1 = require("../utils/jwt-simple");
const User_1 = require("../models/User");
class AuthMiddleware {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    /**
     * Verify JWT token and authenticate user
     */
    authenticate = async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            const token = jwt_simple_1.JWTService.extractTokenFromHeader(authHeader);
            if (!token) {
                res.status(401).json({
                    success: false,
                    message: 'Access token required',
                    error: 'MISSING_TOKEN'
                });
                return;
            }
            // Verify token
            const payload = jwt_simple_1.JWTService.verifyAccessToken(token);
            // Check if user still exists and is active
            const userRepo = this.dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { id: payload.userId }
            });
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'User not found',
                    error: 'USER_NOT_FOUND'
                });
                return;
            }
            if (user.status !== User_1.UserStatus.ACTIVE) {
                res.status(403).json({
                    success: false,
                    message: 'Account is not active',
                    error: 'ACCOUNT_INACTIVE'
                });
                return;
            }
            // Attach user to request
            req.user = {
                userId: user.id,
                email: user.email,
                role: user.role,
                status: user.status
            };
            next();
        }
        catch (error) {
            console.error('Authentication error:', error);
            res.status(401).json({
                success: false,
                message: 'Invalid or expired token',
                error: 'INVALID_TOKEN'
            });
        }
    };
    /**
     * Authorize specific roles
     */
    authorize = (...allowedRoles) => {
        return (req, res, next) => {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    error: 'NOT_AUTHENTICATED'
                });
                return;
            }
            if (!allowedRoles.includes(req.user.role)) {
                res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions',
                    error: 'INSUFFICIENT_PERMISSIONS',
                    required_roles: allowedRoles,
                    user_role: req.user.role
                });
                return;
            }
            next();
        };
    };
    /**
     * Admin only access
     */
    adminOnly = this.authorize(User_1.UserRole.ADMIN);
    /**
     * Expert only access
     */
    expertOnly = this.authorize(User_1.UserRole.EXPERT);
    /**
     * Customer only access
     */
    customerOnly = this.authorize(User_1.UserRole.CUSTOMER);
    /**
     * Expert or Customer access (no admin)
     */
    userOnly = this.authorize(User_1.UserRole.EXPERT, User_1.UserRole.CUSTOMER);
    /**
     * Check if user owns resource (for user-specific endpoints)
     */
    checkOwnership = (userIdParam = 'userId') => {
        return (req, res, next) => {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    error: 'NOT_AUTHENTICATED'
                });
                return;
            }
            const resourceUserId = parseInt(req.params[userIdParam]);
            // Admin can access any resource
            if (req.user.role === User_1.UserRole.ADMIN) {
                next();
                return;
            }
            // User can only access their own resources
            if (req.user.userId !== resourceUserId) {
                res.status(403).json({
                    success: false,
                    message: 'Access denied. You can only access your own resources.',
                    error: 'OWNERSHIP_VIOLATION'
                });
                return;
            }
            next();
        };
    };
    /**
     * Optional authentication (user info if token provided, but not required)
     */
    optionalAuth = async (req, _res, next) => {
        try {
            const authHeader = req.headers.authorization;
            const token = jwt_simple_1.JWTService.extractTokenFromHeader(authHeader);
            if (!token) {
                next(); // No token, but that's okay
                return;
            }
            // Try to verify token
            const payload = jwt_simple_1.JWTService.verifyAccessToken(token);
            // Check if user exists
            const userRepo = this.dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { id: payload.userId, status: User_1.UserStatus.ACTIVE }
            });
            if (user) {
                req.user = {
                    userId: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status
                };
            }
            next();
        }
        catch (error) {
            // Token invalid, but that's okay for optional auth
            next();
        }
    };
}
exports.AuthMiddleware = AuthMiddleware;
//# sourceMappingURL=auth-new.js.map