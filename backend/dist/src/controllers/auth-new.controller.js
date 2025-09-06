"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const User_1 = require("../models/User");
const OTP_1 = require("../models/OTP");
const jwt_simple_1 = require("../utils/jwt-simple");
const emailService_1 = require("../utils/emailService");
class AuthController {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    /**
     * Register new user (Expert or Customer)
     */
    register = async (req, res) => {
        try {
            const { first_name, last_name, email, mobile, password, role } = req.body;
            // Validate required fields
            if (!first_name || !last_name || !email || !mobile || !password || !role) {
                res.status(400).json({
                    success: false,
                    message: 'All fields are required',
                    required_fields: ['first_name', 'last_name', 'email', 'mobile', 'password', 'role']
                });
                return;
            }
            // Validate role (only Expert and Customer can register)
            if (role !== User_1.UserRole.EXPERT && role !== User_1.UserRole.CUSTOMER) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid role. Only Expert and Customer registration is allowed.',
                    allowed_roles: [User_1.UserRole.EXPERT, User_1.UserRole.CUSTOMER]
                });
                return;
            }
            // Check if user already exists
            const userRepo = this.dataSource.getRepository(User_1.User);
            const existingUser = await userRepo.findOne({
                where: [
                    { email },
                    { mobile }
                ]
            });
            if (existingUser) {
                res.status(409).json({
                    success: false,
                    message: existingUser.email === email ? 'Email already registered' : 'Mobile number already registered'
                });
                return;
            }
            // Create new user
            const user = userRepo.create({
                first_name,
                last_name,
                email: email.toLowerCase(),
                mobile,
                password_hash: password, // Will be hashed by @BeforeInsert hook
                role,
                status: User_1.UserStatus.PENDING_VERIFICATION
            });
            await userRepo.save(user);
            // Generate and send OTP
            const otpRepo = this.dataSource.getRepository(OTP_1.OTP);
            // Invalidate any existing OTPs for this email
            await otpRepo.update({ email: user.email, type: OTP_1.OTPType.EMAIL_VERIFICATION, status: OTP_1.OTPStatus.PENDING }, { status: OTP_1.OTPStatus.EXPIRED });
            // Create new OTP
            const otpData = OTP_1.OTP.createWithExpiration(user.email, OTP_1.OTPType.EMAIL_VERIFICATION, 10, user.id);
            const otp = otpRepo.create(otpData);
            await otpRepo.save(otp);
            // Send OTP email
            await emailService_1.EmailService.sendOTPEmail(user.email, otp.otp_code, user.full_name);
            res.status(201).json({
                success: true,
                message: 'Registration successful! Please check your email for verification code.',
                data: {
                    user_id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    status: user.status
                }
            });
        }
        catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: 'Registration failed. Please try again.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
    /**
     * Verify email with OTP
     */
    verifyEmail = async (req, res) => {
        try {
            const { email, otp_code } = req.body;
            if (!email || !otp_code) {
                res.status(400).json({
                    success: false,
                    message: 'Email and OTP code are required'
                });
                return;
            }
            // Find valid OTP
            const otpRepo = this.dataSource.getRepository(OTP_1.OTP);
            const otp = await otpRepo.findOne({
                where: {
                    email: email.toLowerCase(),
                    otp_code,
                    type: OTP_1.OTPType.EMAIL_VERIFICATION,
                    status: OTP_1.OTPStatus.PENDING
                }
            });
            if (!otp) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid or expired OTP code'
                });
                return;
            }
            // Check if OTP is expired
            if (otp.isExpired) {
                await otpRepo.update(otp.id, { status: OTP_1.OTPStatus.EXPIRED });
                res.status(400).json({
                    success: false,
                    message: 'OTP code has expired. Please request a new one.'
                });
                return;
            }
            // Mark OTP as verified
            await otpRepo.update(otp.id, { status: OTP_1.OTPStatus.VERIFIED });
            // Update user status
            const userRepo = this.dataSource.getRepository(User_1.User);
            if (!otp.user_id) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid OTP record'
                });
                return;
            }
            const user = await userRepo.findOne({ where: { id: otp.user_id } });
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
                return;
            }
            await userRepo.update(user.id, {
                email_verified: true,
                status: User_1.UserStatus.ACTIVE
            });
            // Get updated user
            const updatedUser = await userRepo.findOne({ where: { id: user.id } });
            // Generate JWT tokens
            const tokens = jwt_simple_1.JWTService.generateTokenPair(updatedUser);
            // Send welcome email
            await emailService_1.EmailService.sendWelcomeEmail(user.email, user.full_name, user.role);
            res.status(200).json({
                success: true,
                message: 'Email verified successfully! Welcome to Expert Near.',
                data: {
                    user: updatedUser.toSafeJSON(),
                    tokens
                }
            });
        }
        catch (error) {
            console.error('Email verification error:', error);
            res.status(500).json({
                success: false,
                message: 'Email verification failed. Please try again.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
    /**
     * Login user
     */
    login = async (req, res) => {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: 'Email and password are required'
                });
                return;
            }
            // Find user
            const userRepo = this.dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { email: email.toLowerCase() }
            });
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Check password
            const isPasswordValid = await user.verifyPassword(password);
            if (!isPasswordValid) {
                res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Check if user is verified
            if (!user.email_verified) {
                res.status(403).json({
                    success: false,
                    message: 'Please verify your email before logging in',
                    requires_verification: true,
                    user_id: user.id
                });
                return;
            }
            // Check if user is active
            if (user.status !== User_1.UserStatus.ACTIVE) {
                res.status(403).json({
                    success: false,
                    message: 'Your account is not active. Please contact support.'
                });
                return;
            }
            // Generate tokens
            const tokens = jwt_simple_1.JWTService.generateTokenPair(user);
            res.status(200).json({
                success: true,
                message: 'Login successful',
                data: {
                    user: user.toSafeJSON(),
                    tokens
                }
            });
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Login failed. Please try again.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
    /**
     * Resend OTP for email verification
     */
    resendOTP = async (req, res) => {
        try {
            const { email } = req.body;
            if (!email) {
                res.status(400).json({
                    success: false,
                    message: 'Email is required'
                });
                return;
            }
            // Find user
            const userRepo = this.dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { email: email.toLowerCase() }
            });
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
                return;
            }
            if (user.email_verified) {
                res.status(400).json({
                    success: false,
                    message: 'Email is already verified'
                });
                return;
            }
            // Invalidate existing OTPs
            const otpRepo = this.dataSource.getRepository(OTP_1.OTP);
            await otpRepo.update({ email: user.email, type: OTP_1.OTPType.EMAIL_VERIFICATION, status: OTP_1.OTPStatus.PENDING }, { status: OTP_1.OTPStatus.EXPIRED });
            // Create new OTP
            const otpData = OTP_1.OTP.createWithExpiration(user.email, OTP_1.OTPType.EMAIL_VERIFICATION, 10, user.id);
            const otp = otpRepo.create(otpData);
            await otpRepo.save(otp);
            // Send OTP email
            await emailService_1.EmailService.sendOTPEmail(user.email, otp.otp_code, user.full_name);
            res.status(200).json({
                success: true,
                message: 'New verification code sent to your email'
            });
        }
        catch (error) {
            console.error('Resend OTP error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to resend verification code. Please try again.',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
    /**
     * Get current user profile
     */
    getProfile = async (req, res) => {
        try {
            // User is available from auth middleware
            const userId = req.user.userId;
            const userRepo = this.dataSource.getRepository(User_1.User);
            const user = await userRepo.findOne({
                where: { id: userId }
            });
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: {
                    user: user.toSafeJSON()
                }
            });
        }
        catch (error) {
            console.error('Get profile error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to get user profile',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
}
exports.AuthController = AuthController;
//# sourceMappingURL=auth-new.controller.js.map