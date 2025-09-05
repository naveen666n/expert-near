const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Client } = require('pg');

const app = express();
const port = 5000;

// PostgreSQL client
const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'password',
  database: 'expert_near'
});

// Middleware
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:3004'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Customer Registration
app.post('/api/v1/auth/register/customer', async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, address, city, zipCode } = req.body;
    
    console.log(`Customer registration request: ${email}`);
    
    // Check if user already exists
    const existingUserResult = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUserResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Insert user
    const insertResult = await client.query(`
      INSERT INTO users (first_name, last_name, email, password, phone, address, city, zip_code, user_type, is_verified, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
      RETURNING id, first_name, last_name, email, phone, user_type, is_verified
    `, [firstName, lastName, email, hashedPassword, phone, address, city, zipCode, 'customer', true]);
    
    const savedUser = insertResult.rows[0];
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser.id, email: savedUser.email, userType: savedUser.user_type },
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
        firstName: savedUser.first_name,
        lastName: savedUser.last_name,
        email: savedUser.email,
        phone: savedUser.phone,
        userType: savedUser.user_type,
        isVerified: savedUser.is_verified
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
app.post('/api/v1/auth/register/expert', async (req, res) => {
  try {
    const { 
      firstName, lastName, email, password, phone, businessName, 
      businessType, experience, hourlyRate, skills, description 
    } = req.body;
    
    console.log(`Expert registration request: ${email}`);
    
    // Check if user already exists
    const existingUserResult = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUserResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Expert already exists with this email'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Insert expert
    const insertResult = await client.query(`
      INSERT INTO users (first_name, last_name, email, password, phone, business_name, business_type, experience, hourly_rate, skills, description, user_type, is_verified, profile_status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
      RETURNING id, first_name, last_name, email, phone, business_name, user_type, is_verified, profile_status
    `, [firstName, lastName, email, hashedPassword, phone, businessName, businessType, experience, hourlyRate, skills, description, 'expert', true, 'approved']);
    
    const savedUser = insertResult.rows[0];
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser.id, email: savedUser.email, userType: savedUser.user_type },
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
        firstName: savedUser.first_name,
        lastName: savedUser.last_name,
        email: savedUser.email,
        phone: savedUser.phone,
        businessName: savedUser.business_name,
        userType: savedUser.user_type,
        isVerified: savedUser.is_verified,
        profileStatus: savedUser.profile_status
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
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log(`Login request: ${email}`);
    
    // Find user
    const userResult = await client.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const user = userResult.rows[0];
    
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
      { userId: user.id, email: user.email, userType: user.user_type },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );
    
    console.log(`${user.user_type} logged in successfully: ${email}`);
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone: user.phone,
        userType: user.user_type,
        isVerified: user.is_verified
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

async function startServer() {
  try {
    // Connect to PostgreSQL
    await client.connect();
    console.log('✅ PostgreSQL connected');
    
    // Create users table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(255),
        user_type VARCHAR(50) NOT NULL,
        is_verified BOOLEAN DEFAULT true,
        address VARCHAR(255),
        city VARCHAR(255),
        zip_code VARCHAR(20),
        business_name VARCHAR(255),
        business_type VARCHAR(255),
        experience VARCHAR(255),
        hourly_rate DECIMAL(10,2),
        skills TEXT,
        description TEXT,
        profile_status VARCHAR(50) DEFAULT 'approved',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('✅ Users table ready');
    
    app.listen(port, () => {
      console.log(`🚀 PostgreSQL Backend Server running on port ${port}`);
      console.log(`📊 Health: http://localhost:${port}/health`);
      console.log(`🔐 Auth: http://localhost:${port}/api/v1/auth`);
      console.log(`🗄️  Database: PostgreSQL (localhost:5432/expert_near)`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();