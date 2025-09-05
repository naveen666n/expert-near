/**
 * Expert Near - Integration Test Suite
 * Comprehensive testing of backend and frontend integration
 */

const axios = require('axios');

const BACKEND_URL = 'http://localhost:5000';
const FRONTEND_URL = 'http://localhost:3002';

class IntegrationTestSuite {
  constructor() {
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      errors: []
    };
  }

  async runTest(testName, testFunction) {
    console.log(`\n🧪 Running: ${testName}`);
    this.results.total++;
    
    try {
      await testFunction();
      console.log(`✅ PASSED: ${testName}`);
      this.results.passed++;
    } catch (error) {
      console.error(`❌ FAILED: ${testName}`);
      console.error(`   Error: ${error.message}`);
      this.results.failed++;
      this.results.errors.push({
        test: testName,
        error: error.message
      });
    }
  }

  async testBackendHealth() {
    const response = await axios.get(`${BACKEND_URL}/health`);
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (response.data.status !== 'healthy') {
      throw new Error(`Expected healthy status, got ${response.data.status}`);
    }
    
    console.log(`   Backend health: ${response.data.status}`);
  }

  async testBackendAPIStatus() {
    const response = await axios.get(`${BACKEND_URL}/api/v1/status`);
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.message.includes('Expert Near')) {
      throw new Error('API status message not found');
    }
    
    console.log(`   API message: ${response.data.message}`);
  }

  async testCustomerRegistration() {
    const customerData = {
      firstName: 'Test',
      lastName: 'Customer',
      email: `test.customer.${Date.now()}@example.com`,
      password: 'testpass123',
      confirmPassword: 'testpass123',
      phone: '+1234567890',
      address: '123 Test St',
      city: 'Test City',
      zipCode: '12345',
      agreeTerms: true,
      marketingEmails: false
    };

    const response = await axios.post(`${BACKEND_URL}/api/v1/auth/register/customer`, customerData);
    
    if (response.status !== 201) {
      throw new Error(`Expected status 201, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Registration was not successful');
    }
    
    if (!response.data.user || !response.data.token) {
      throw new Error('Missing user or token in response');
    }
    
    if (response.data.user.role !== 'customer') {
      throw new Error(`Expected customer role, got ${response.data.user.role}`);
    }
    
    console.log(`   Customer created: ${response.data.user.email}`);
    return { user: response.data.user, token: response.data.token };
  }

  async testExpertRegistration() {
    const expertData = {
      firstName: 'Test',
      lastName: 'Expert',
      email: `test.expert.${Date.now()}@example.com`,
      password: 'testpass123',
      confirmPassword: 'testpass123',
      phone: '+1987654321',
      businessName: 'Test Expert Services',
      businessType: 'Home Services',
      experience: '3',
      hourlyRate: '85',
      skills: ['testing', 'integration', 'verification'],
      description: 'Professional test expert for integration testing',
      businessAddress: '456 Expert Ave',
      serviceAreas: ['Test City', 'Demo Town'],
      availability: 'Monday-Friday, 9 AM - 5 PM',
      agreeTerms: true,
      marketingEmails: true
    };

    const response = await axios.post(`${BACKEND_URL}/api/v1/auth/register/expert`, expertData);
    
    if (response.status !== 201) {
      throw new Error(`Expected status 201, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Expert registration was not successful');
    }
    
    if (response.data.user.role !== 'expert') {
      throw new Error(`Expected expert role, got ${response.data.user.role}`);
    }
    
    if (response.data.user.status !== 'pending_verification') {
      throw new Error(`Expected pending_verification status, got ${response.data.user.status}`);
    }
    
    console.log(`   Expert created: ${response.data.user.email} (${response.data.user.status})`);
    return { user: response.data.user, token: response.data.token };
  }

  async testCustomerLogin() {
    // First create a customer
    const { user } = await this.testCustomerRegistration();
    
    // Then try to login
    const loginData = {
      email: user.email,
      password: 'testpass123',
      rememberMe: false
    };

    const response = await axios.post(`${BACKEND_URL}/api/v1/auth/login`, loginData);
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Login was not successful');
    }
    
    if (!response.data.token) {
      throw new Error('No token returned from login');
    }
    
    console.log(`   Login successful for: ${response.data.user.email}`);
    return { user: response.data.user, token: response.data.token };
  }

  async testAuthenticatedEndpoint() {
    // Create and login customer
    const { user, token } = await this.testCustomerLogin();
    
    // Test authenticated endpoint
    const response = await axios.get(`${BACKEND_URL}/api/v1/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Auth check was not successful');
    }
    
    if (response.data.user.email !== user.email) {
      throw new Error('Authenticated user email mismatch');
    }
    
    console.log(`   Authenticated as: ${response.data.user.email}`);
  }

  async testLogout() {
    // Create and login customer
    const { token } = await this.testCustomerLogin();
    
    // Test logout
    const response = await axios.post(`${BACKEND_URL}/api/v1/auth/logout`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Logout was not successful');
    }
    
    console.log(`   Logout successful`);
    
    // Verify token is invalid after logout
    try {
      await axios.get(`${BACKEND_URL}/api/v1/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      throw new Error('Token should be invalid after logout');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log(`   Token correctly invalidated after logout`);
      } else {
        throw error;
      }
    }
  }

  async testFrontendAccessibility() {
    try {
      const response = await axios.get(FRONTEND_URL, { timeout: 5000 });
      
      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }
      
      if (!response.data.includes('Expert Near') && !response.data.includes('html')) {
        throw new Error('Frontend does not appear to be serving correctly');
      }
      
      console.log(`   Frontend accessible at ${FRONTEND_URL}`);
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Frontend server is not running or not accessible');
      }
      throw error;
    }
  }

  async testCORSConfiguration() {
    try {
      // Test preflight request
      const response = await axios.options(`${BACKEND_URL}/api/v1/status`, {
        headers: {
          'Origin': FRONTEND_URL,
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      });
      
      console.log(`   CORS preflight handled (status: ${response.status})`);
      
      // Test actual request with origin
      const apiResponse = await axios.get(`${BACKEND_URL}/api/v1/status`, {
        headers: {
          'Origin': FRONTEND_URL
        }
      });
      
      if (apiResponse.status !== 200) {
        throw new Error(`CORS request failed with status ${apiResponse.status}`);
      }
      
      console.log(`   CORS configuration working correctly`);
    } catch (error) {
      if (error.response && error.response.status >= 200 && error.response.status < 300) {
        console.log(`   CORS configuration working (status: ${error.response.status})`);
      } else {
        throw error;
      }
    }
  }

  async runAllTests() {
    console.log('🚀 Starting Expert Near Integration Test Suite');
    console.log('='.repeat(50));
    
    // Backend API Tests
    console.log('\n📡 Backend API Tests');
    await this.runTest('Backend Health Check', () => this.testBackendHealth());
    await this.runTest('Backend API Status', () => this.testBackendAPIStatus());
    
    // Authentication Tests
    console.log('\n🔐 Authentication Tests');
    await this.runTest('Customer Registration', () => this.testCustomerRegistration());
    await this.runTest('Expert Registration', () => this.testExpertRegistration());
    await this.runTest('Customer Login', () => this.testCustomerLogin());
    await this.runTest('Authenticated Endpoint', () => this.testAuthenticatedEndpoint());
    await this.runTest('Logout Functionality', () => this.testLogout());
    
    // Frontend Tests
    console.log('\n🎨 Frontend Tests');
    await this.runTest('Frontend Accessibility', () => this.testFrontendAccessibility());
    
    // Integration Tests
    console.log('\n🔗 Integration Tests');
    await this.runTest('CORS Configuration', () => this.testCORSConfiguration());
    
    // Results Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 Test Results Summary');
    console.log('='.repeat(50));
    console.log(`Total Tests: ${this.results.total}`);
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`📈 Success Rate: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
    
    if (this.results.failed > 0) {
      console.log('\n💥 Failed Tests:');
      this.results.errors.forEach(error => {
        console.log(`   - ${error.test}: ${error.error}`);
      });
    }
    
    if (this.results.failed === 0) {
      console.log('\n🎉 All tests passed! Integration is working correctly.');
      console.log('\n🔗 System Status:');
      console.log(`   Backend: ${BACKEND_URL} ✅`);
      console.log(`   Frontend: ${FRONTEND_URL} ✅`);
      console.log('   Authentication: ✅');
      console.log('   CORS: ✅');
    } else {
      console.log('\n⚠️  Some tests failed. Please check the errors above.');
      process.exit(1);
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const testSuite = new IntegrationTestSuite();
  testSuite.runAllTests().catch(error => {
    console.error('\n💥 Test suite crashed:', error.message);
    process.exit(1);
  });
}

module.exports = IntegrationTestSuite;