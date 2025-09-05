/**
 * Simple Expert Near Backend Server for Development (JavaScript version)
 */
const express = require('express');
const cors = require('cors');

const app = express();
const port = parseInt(process.env.PORT || '5000', 10);

// Basic middleware
app.use(cors({
  origin: [
    'http://localhost:3001',
    'http://localhost:3002', 
    'http://localhost:3000',
    process.env.CORS_ORIGIN
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// API status endpoint
app.get('/api/v1/status', (req, res) => {
  res.json({
    message: 'Expert Near Premium API is running! 🚀',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    features: {
      authentication: '✅ Available',
      database: '💾 In-Memory', 
      services: '⏳ Coming Soon',
      experts: '⏳ Coming Soon',
      bookings: '⏳ Coming Soon'
    }
  });
});

// In-memory user storage for demonstration
const users = new Map();
const sessions = new Map();

// Utility functions
const hashPassword = (password) => `hashed_${password}`;
const generateToken = () => Math.random().toString(36).substr(2) + Date.now().toString(36);
const generateUserId = () => `user_${Date.now()}_${Math.random().toString(36).substr(2)}`;

// Auth endpoints
app.get('/api/v1/auth/status', (req, res) => {
  res.json({ 
    message: 'Authentication system ready',
    endpoints: {
      login: 'POST /api/v1/auth/login',
      register: 'POST /api/v1/auth/register',
      logout: 'POST /api/v1/auth/logout'
    }
  });
});

// Login endpoint
app.post('/api/v1/auth/login', (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const user = Array.from(users.values()).find(u => u.email === email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify password (in real app, use bcrypt)
    if (user.password !== hashPassword(password)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate session
    const token = generateToken();
    const sessionData = {
      userId: user.id,
      email: user.email,
      role: user.role,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000)) // 30 days or 1 day
    };
    
    sessions.set(token, sessionData);

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      },
      token,
      expiresIn: rememberMe ? '30 days' : '1 day'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Customer registration endpoint
app.post('/api/v1/auth/register/customer', (req, res) => {
  try {
    const { 
      firstName, lastName, email, password, confirmPassword,
      phone, address, city, zipCode, agreeTerms, marketingEmails 
    } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email, and password are required'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (!agreeTerms) {
      return res.status(400).json({
        success: false,
        message: 'You must agree to the terms and conditions'
      });
    }

    // Check if user exists
    const existingUser = Array.from(users.values()).find(u => u.email === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user
    const userId = generateUserId();
    const newUser = {
      id: userId,
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashPassword(password),
      phone,
      address,
      city,
      zipCode,
      role: 'customer',
      status: 'active',
      marketingEmails,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    users.set(userId, newUser);

    // Generate session token
    const token = generateToken();
    const sessionData = {
      userId,
      email: newUser.email,
      role: newUser.role,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day
    };
    
    sessions.set(token, sessionData);

    res.status(201).json({
      success: true,
      message: 'Customer account created successfully',
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role
      },
      token
    });

  } catch (error) {
    console.error('Customer registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Expert registration endpoint
app.post('/api/v1/auth/register/expert', (req, res) => {
  try {
    const {
      firstName, lastName, email, password, confirmPassword,
      phone, businessName, businessType, experience, hourlyRate,
      skills, description, businessAddress, serviceAreas, availability,
      agreeTerms, marketingEmails
    } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !password || !businessName) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email, password, and business name are required'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (!agreeTerms) {
      return res.status(400).json({
        success: false,
        message: 'You must agree to the terms and conditions'
      });
    }

    // Check if user exists
    const existingUser = Array.from(users.values()).find(u => u.email === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create expert user
    const userId = generateUserId();
    const newUser = {
      id: userId,
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: hashPassword(password),
      phone,
      businessName,
      businessType,
      experience,
      hourlyRate: parseFloat(hourlyRate),
      skills,
      description,
      businessAddress,
      serviceAreas,
      availability,
      role: 'expert',
      status: 'pending_verification',
      marketingEmails,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    users.set(userId, newUser);

    // Generate session token
    const token = generateToken();
    const sessionData = {
      userId,
      email: newUser.email,
      role: newUser.role,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day
    };
    
    sessions.set(token, sessionData);

    res.status(201).json({
      success: true,
      message: 'Expert application submitted successfully. Account pending verification.',
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        businessName: newUser.businessName,
        role: newUser.role,
        status: newUser.status
      },
      token
    });

  } catch (error) {
    console.error('Expert registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Admin login endpoint
app.post('/api/v1/auth/admin/login', (req, res) => {
  try {
    const { username, password, twoFactorCode, rememberDevice } = req.body;
    
    // Hard-coded admin credentials for demo
    const adminCredentials = {
      username: 'admin',
      password: 'admin123',
      twoFactorSecret: '123456'
    };

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    if (username !== adminCredentials.username || password !== adminCredentials.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // If 2FA code provided, verify it
    if (twoFactorCode) {
      if (twoFactorCode !== adminCredentials.twoFactorSecret) {
        return res.status(401).json({
          success: false,
          message: 'Invalid 2FA code'
        });
      }

      // Generate admin session
      const token = generateToken();
      const sessionData = {
        userId: 'admin_001',
        username: 'admin',
        role: 'admin',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + (rememberDevice ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000)) // 7 days or 8 hours
      };
      
      sessions.set(token, sessionData);

      return res.json({
        success: true,
        message: 'Admin login successful',
        user: {
          id: 'admin_001',
          username: 'admin',
          role: 'admin'
        },
        token
      });
    }

    // First step - require 2FA
    res.json({
      success: false,
      requireTwoFactor: true,
      message: 'Please provide 2FA code'
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Logout endpoint
app.post('/api/v1/auth/logout', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token && sessions.has(token)) {
      sessions.delete(token);
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get current user endpoint
app.get('/api/v1/auth/me', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const session = sessions.get(token);
    if (!session || session.expiresAt < new Date()) {
      sessions.delete(token);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    const user = users.get(session.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        businessName: user.businessName,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Profile endpoint (alias for /me)
app.get('/api/v1/auth/profile', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No authentication token provided'
      });
    }

    const session = sessions.get(token);
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    const user = users.get(session.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        businessName: user.businessName,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.get('/api/v1/services/search', (req, res) => {
  res.json({ 
    message: 'Service search - to be implemented',
    data: []
  });
});

// Start server
app.listen(port, () => {
  console.log(`
🚀 Expert Near Backend (Simple) is running!

📊 Environment: ${process.env.NODE_ENV || 'development'}  
🌐 Server: http://localhost:${port}
💎 Status: http://localhost:${port}/api/v1/status
🏥 Health: http://localhost:${port}/health

✅ Ready for development!
  `);
});

module.exports = app;