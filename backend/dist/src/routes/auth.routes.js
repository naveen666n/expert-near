"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const connection_1 = require("../database/connection");
const User_1 = require("../models/User");
const jwt_1 = require("../utils/jwt");
const router = (0, express_1.Router)();
// Customer Registration
router.post('/register/customer', async (req, res) => {
    try {
        const { firstName, lastName, email, password, phone, address, city, zipCode } = req.body;
        console.log(`Customer registration request: ${email}`);
        const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
        // Check if user already exists
        const existingUser = await userRepository.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        // Create user
        const user = userRepository.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            phone,
            address,
            city,
            zipCode,
            userType: User_1.UserType.CUSTOMER,
            isVerified: true
        });
        const savedUser = await userRepository.save(user);
        // Generate JWT token
        const token = (0, jwt_1.generateToken)({
            userId: savedUser.id.toString(),
            email: savedUser.email,
            role: savedUser.userType
        });
        console.log(`Customer registered successfully: ${email}`);
        return res.status(201).json({
            success: true,
            message: 'Customer registered successfully',
            token,
            user: {
                id: savedUser.id,
                firstName: savedUser.firstName,
                lastName: savedUser.lastName,
                email: savedUser.email,
                phone: savedUser.phone,
                userType: savedUser.userType,
                isVerified: savedUser.isVerified
            }
        });
    }
    catch (error) {
        console.error('Customer registration error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Expert Registration
router.post('/register/expert', async (req, res) => {
    try {
        const { firstName, lastName, email, password, phone, businessName, businessType, experience, hourlyRate, skills, description } = req.body;
        console.log(`Expert registration request: ${email}`);
        const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
        // Check if user already exists
        const existingUser = await userRepository.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Expert already exists with this email'
            });
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        // Create expert
        const user = userRepository.create({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            phone,
            businessName,
            businessType,
            experience,
            hourlyRate,
            skills,
            description,
            userType: User_1.UserType.EXPERT,
            isVerified: true,
            profileStatus: 'approved'
        });
        const savedUser = await userRepository.save(user);
        // Generate JWT token
        const token = (0, jwt_1.generateToken)({
            userId: savedUser.id.toString(),
            email: savedUser.email,
            role: savedUser.userType
        });
        console.log(`Expert registered successfully: ${email}`);
        return res.status(201).json({
            success: true,
            message: 'Expert registered successfully',
            token,
            user: {
                id: savedUser.id,
                firstName: savedUser.firstName,
                lastName: savedUser.lastName,
                email: savedUser.email,
                phone: savedUser.phone,
                businessName: savedUser.businessName,
                userType: savedUser.userType,
                isVerified: savedUser.isVerified,
                profileStatus: savedUser.profileStatus
            }
        });
    }
    catch (error) {
        console.error('Expert registration error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`Login request: ${email}`);
        const userRepository = connection_1.AppDataSource.getRepository(User_1.User);
        // Find user
        const user = await userRepository.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        // Verify password
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        // Generate JWT token
        const token = (0, jwt_1.generateToken)({
            userId: user.id.toString(),
            email: user.email,
            role: user.userType
        });
        console.log(`${user.userType} logged in successfully: ${email}`);
        return res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                userType: user.userType,
                isVerified: user.isVerified
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map