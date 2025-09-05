/**
 * Backend Authentication Tests
 * Tests all authentication endpoints for Expert Near
 */
import request from 'supertest';
import app from '../src/server-simple';

describe('Authentication Endpoints', () => {
  let server: any;

  beforeAll(() => {
    server = app;
  });

  describe('POST /api/v1/auth/login', () => {
    it('should return 400 when email is missing', async () => {
      const response = await request(server)
        .post('/api/v1/auth/login')
        .send({ password: 'test123' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email and password are required');
    });

    it('should return 400 when password is missing', async () => {
      const response = await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'test@example.com' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email and password are required');
    });

    it('should return 401 for invalid credentials', async () => {
      const response = await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'invalid@example.com', password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password');
    });
  });

  describe('POST /api/v1/auth/register/customer', () => {
    it('should return 400 when required fields are missing', async () => {
      const response = await request(server)
        .post('/api/v1/auth/register/customer')
        .send({ firstName: 'John' }); // Missing required fields

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('First name, last name, email, and password are required');
    });

    it('should return 400 when passwords do not match', async () => {
      const response = await request(server)
        .post('/api/v1/auth/register/customer')
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          password: 'password123',
          confirmPassword: 'differentpassword',
          agreeTerms: true
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Passwords do not match');
    });

    it('should return 400 when terms are not agreed', async () => {
      const response = await request(server)
        .post('/api/v1/auth/register/customer')
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          password: 'password123',
          confirmPassword: 'password123',
          agreeTerms: false
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('You must agree to the terms and conditions');
    });

    it('should successfully register a new customer', async () => {
      const customerData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        phone: '1234567890',
        address: '123 Main St',
        city: 'New York',
        zipCode: '10001',
        agreeTerms: true,
        marketingEmails: true
      };

      const response = await request(server)
        .post('/api/v1/auth/register/customer')
        .send(customerData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Customer account created successfully');
      expect(response.body.user).toBeDefined();
      expect(response.body.user.role).toBe('customer');
      expect(response.body.token).toBeDefined();
    });

    it('should return 409 when user already exists', async () => {
      const customerData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com', // Same email as previous test
        password: 'password123',
        confirmPassword: 'password123',
        agreeTerms: true
      };

      const response = await request(server)
        .post('/api/v1/auth/register/customer')
        .send(customerData);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User with this email already exists');
    });

    it('should allow login after successful registration', async () => {
      const response = await request(server)
        .post('/api/v1/auth/login')
        .send({
          email: 'john.doe@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.user.role).toBe('customer');
      expect(response.body.token).toBeDefined();
    });
  });

  describe('POST /api/v1/auth/register/expert', () => {
    it('should return 400 when required fields are missing', async () => {
      const response = await request(server)
        .post('/api/v1/auth/register/expert')
        .send({ firstName: 'Jane' }); // Missing required fields

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('First name, last name, email, password, and business name are required');
    });

    it('should successfully register a new expert', async () => {
      const expertData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        password: 'expertpass123',
        confirmPassword: 'expertpass123',
        phone: '0987654321',
        businessName: 'Smith Consulting',
        businessType: 'Consulting',
        experience: '5 years',
        hourlyRate: '100',
        skills: 'Project Management, Strategy',
        description: 'Experienced consultant',
        businessAddress: '456 Business Ave',
        serviceAreas: 'New York, New Jersey',
        availability: 'Mon-Fri 9-5',
        agreeTerms: true,
        marketingEmails: false
      };

      const response = await request(server)
        .post('/api/v1/auth/register/expert')
        .send(expertData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Expert application submitted successfully. Account pending verification.');
      expect(response.body.user).toBeDefined();
      expect(response.body.user.role).toBe('expert');
      expect(response.body.user.status).toBe('pending_verification');
      expect(response.body.token).toBeDefined();
    });

    it('should allow expert login after registration', async () => {
      const response = await request(server)
        .post('/api/v1/auth/login')
        .send({
          email: 'jane.smith@example.com',
          password: 'expertpass123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.role).toBe('expert');
      expect(response.body.user.status).toBe('pending_verification');
    });
  });

  describe('POST /api/v1/auth/admin/login', () => {
    it('should return 400 when credentials are missing', async () => {
      const response = await request(server)
        .post('/api/v1/auth/admin/login')
        .send({ username: 'admin' }); // Missing password

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Username and password are required');
    });

    it('should return 401 for invalid admin credentials', async () => {
      const response = await request(server)
        .post('/api/v1/auth/admin/login')
        .send({
          username: 'wrongadmin',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should require 2FA for valid admin credentials', async () => {
      const response = await request(server)
        .post('/api/v1/auth/admin/login')
        .send({
          username: 'admin',
          password: 'admin123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(false);
      expect(response.body.requireTwoFactor).toBe(true);
      expect(response.body.message).toBe('Please provide 2FA code');
    });

    it('should return 401 for invalid 2FA code', async () => {
      const response = await request(server)
        .post('/api/v1/auth/admin/login')
        .send({
          username: 'admin',
          password: 'admin123',
          twoFactorCode: '000000' // Invalid 2FA code
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid 2FA code');
    });

    it('should successfully login admin with valid 2FA', async () => {
      const response = await request(server)
        .post('/api/v1/auth/admin/login')
        .send({
          username: 'admin',
          password: 'admin123',
          twoFactorCode: '123456', // Valid 2FA code
          rememberDevice: true
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Admin login successful');
      expect(response.body.user.role).toBe('admin');
      expect(response.body.token).toBeDefined();
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let customerToken: string;

    beforeAll(async () => {
      // Get a customer token for testing
      const loginResponse = await request(server)
        .post('/api/v1/auth/login')
        .send({
          email: 'john.doe@example.com',
          password: 'password123'
        });
      customerToken = loginResponse.body.token;
    });

    it('should return 401 when no token is provided', async () => {
      const response = await request(server)
        .get('/api/v1/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No token provided');
    });

    it('should return 401 for invalid token', async () => {
      const response = await request(server)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid_token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });

    it('should return user data for valid token', async () => {
      const response = await request(server)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('john.doe@example.com');
      expect(response.body.user.role).toBe('customer');
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    let customerToken: string;

    beforeAll(async () => {
      // Get a customer token for testing
      const loginResponse = await request(server)
        .post('/api/v1/auth/login')
        .send({
          email: 'john.doe@example.com',
          password: 'password123'
        });
      customerToken = loginResponse.body.token;
    });

    it('should successfully logout with valid token', async () => {
      const response = await request(server)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Logged out successfully');
    });

    it('should still return success even without token (graceful logout)', async () => {
      const response = await request(server)
        .post('/api/v1/auth/logout');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Logged out successfully');
    });

    it('should invalidate token after logout', async () => {
      const response = await request(server)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid or expired token');
    });
  });

  describe('Health Check Endpoints', () => {
    it('should return health status', async () => {
      const response = await request(server)
        .get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.version).toBe('1.0.0');
    });

    it('should return API status', async () => {
      const response = await request(server)
        .get('/api/v1/status');

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Expert Near Premium API is running! 🚀');
      expect(response.body.features).toBeDefined();
    });
  });
});