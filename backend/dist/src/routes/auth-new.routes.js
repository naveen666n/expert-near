"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuthRoutes = void 0;
const express_1 = require("express");
const auth_new_controller_1 = require("../controllers/auth-new.controller");
const auth_new_1 = require("../middleware/auth-new");
const jwt_simple_1 = require("../utils/jwt-simple");
const User_1 = require("../models/User");
const createAuthRoutes = (dataSource) => {
    const router = (0, express_1.Router)();
    const authController = new auth_new_controller_1.AuthController(dataSource);
    const authMiddleware = new auth_new_1.AuthMiddleware(dataSource);
    /**
     * @route   POST /api/v1/auth/register
     * @desc    Register new user (Expert or Customer only)
     * @access  Public
     * @body    { first_name, last_name, email, mobile, password, role }
     */
    router.post('/register', authController.register);
    /**
     * @route   POST /api/v1/auth/verify-email
     * @desc    Verify email address with OTP
     * @access  Public
     * @body    { email, otp_code }
     */
    router.post('/verify-email', authController.verifyEmail);
    /**
     * @route   POST /api/v1/auth/resend-otp
     * @desc    Resend OTP for email verification
     * @access  Public
     * @body    { email }
     */
    router.post('/resend-otp', authController.resendOTP);
    /**
     * @route   POST /api/v1/auth/login
     * @desc    Login user (Expert, Customer, or Admin)
     * @access  Public
     * @body    { email, password }
     */
    router.post('/login', authController.login);
    /**
     * @route   GET /api/v1/auth/profile
     * @desc    Get current user profile
     * @access  Private
     * @headers Authorization: Bearer <token>
     */
    router.get('/profile', authMiddleware.authenticate, authController.getProfile);
    /**
     * @route   POST /api/v1/auth/refresh
     * @desc    Refresh access token using refresh token
     * @access  Public
     * @body    { refresh_token }
     */
    router.post('/refresh', async (req, res) => {
        try {
            const { refresh_token } = req.body;
            if (!refresh_token) {
                res.status(400).json({
                    success: false,
                    message: 'Refresh token is required'
                });
                return;
            }
            // Verify refresh token
            const payload = jwt_simple_1.JWTService.verifyRefreshToken(refresh_token);
            // Get user
            const userRepo = dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { id: payload.userId }
            });
            if (!user || user.status !== User_1.UserStatus.ACTIVE) {
                res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token'
                });
                return;
            }
            // Generate new tokens
            const tokens = jwt_simple_1.JWTService.generateTokenPair(user);
            res.json({
                success: true,
                message: 'Tokens refreshed successfully',
                data: { tokens }
            });
        }
        catch (error) {
            res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh token'
            });
        }
    });
    /**
     * @route   POST /api/v1/auth/logout
     * @desc    Logout user (invalidate tokens)
     * @access  Private
     */
    router.post('/logout', authMiddleware.authenticate, async (_req, res) => {
        try {
            // In a real app, you'd blacklist the token here
            // For now, just return success as client will remove token
            res.json({
                success: true,
                message: 'Logged out successfully'
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
    });
    /**
     * @route   GET /api/v1/auth/check
     * @desc    Check if token is valid
     * @access  Private
     */
    router.get('/check', authMiddleware.authenticate, (req, res) => {
        res.json({
            success: true,
            message: 'Token is valid',
            data: {
                user: req.user
            }
        });
    });
    return router;
};
exports.createAuthRoutes = createAuthRoutes;
//# sourceMappingURL=auth-new.routes.js.map