import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '@/database/connection';
import { User, UserType } from '@/models/User';
// import { logger } from '@/utils/logger';

const router = Router();

// Customer Registration
router.post('/register/customer', async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, address, city, zipCode } = req.body;
    
    console.log(`Customer registration request: ${email}`);
    
    const userRepository = AppDataSource.getRepository(User);
    
    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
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
      userType: UserType.CUSTOMER,
      isVerified: true
    });
    
    const savedUser = await userRepository.save(user);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser.id, email: savedUser.email, userType: savedUser.userType },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );
    
    console.log(`Customer registered successfully: ${email}`);
    
    res.status(201).json({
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
    
  } catch (error) {
    console.error('Customer registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Expert Registration
router.post('/register/expert', async (req, res) => {
  try {
    const { 
      firstName, lastName, email, password, phone, businessName, 
      businessType, experience, hourlyRate, skills, description 
    } = req.body;
    
    console.log(`Expert registration request: ${email}`);
    
    const userRepository = AppDataSource.getRepository(User);
    
    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Expert already exists with this email'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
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
      userType: UserType.EXPERT,
      isVerified: true,
      profileStatus: 'approved'
    });
    
    const savedUser = await userRepository.save(user);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser.id, email: savedUser.email, userType: savedUser.userType },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );
    
    console.log(`Expert registered successfully: ${email}`);
    
    res.status(201).json({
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
    
  } catch (error) {
    console.error('Expert registration error:', error);
    res.status(500).json({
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
    
    const userRepository = AppDataSource.getRepository(User);
    
    // Find user
    const user = await userRepository.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, userType: user.userType },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );
    
    console.log(`${user.userType} logged in successfully: ${email}`);
    
    res.json({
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
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;