import puppeteer, { Browser, Page } from 'puppeteer';

interface IntegrationTestResults {
  backendHealth: boolean;
  frontendHealth: boolean;
  customerRegistration: boolean;
  expertRegistration: boolean;
  login: boolean;
}

class IntegrationTester {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private frontendUrl: string = 'http://localhost:3001';
  private backendUrl: string = 'http://localhost:5000';

  constructor() {
    // Properties initialized above
  }

  async setup(): Promise<void> {
    console.log('🚀 Setting up browser for integration testing...');
    this.browser = await puppeteer.launch({
      headless: false, // Set to true for headless testing
      slowMo: 100, // Slow down actions for visibility
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    this.page = await this.browser.newPage();
    
    // Set viewport
    await this.page.setViewport({ width: 1200, height: 800 });
    
    // Enable request/response logging
    this.page.on('request', (request) => {
      if (request.url().includes('localhost:5000')) {
        console.log(`🔤 Request: ${request.method()} ${request.url()}`);
      }
    });
    
    this.page.on('response', (response) => {
      if (response.url().includes('localhost:5000')) {
        console.log(`📡 Response: ${response.status()} ${response.url()}`);
      }
    });
    
    // Enable console logging from the page
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log(`❌ Page Error: ${msg.text()}`);
      } else if (msg.type() === 'log') {
        console.log(`💬 Page Log: ${msg.text()}`);
      }
    });
  }

  async testCustomerRegistration(): Promise<boolean> {
    console.log('\n🧪 Testing Customer Registration Flow...');
    
    try {
      // Navigate to customer registration page
      console.log('📱 Navigating to customer registration page...');
      await this.page!.goto(`${this.frontendUrl}/register/customer`, { waitUntil: 'networkidle0' });
      
      // Wait for the form to load
      await this.page!.waitForSelector('form', { timeout: 5000 });
      console.log('✅ Customer registration form loaded');
      
      // Fill Step 1: Basic Information
      console.log('📝 Filling Step 1: Basic Information...');
      await this.page!.type('input[name="firstName"]', 'John');
      await this.page!.type('input[name="lastName"]', 'Doe');
      await this.page!.type('input[name="email"]', 'john.doe.test@example.com');
      await this.page!.type('input[name="phone"]', '555-0123');
      
      // Click continue to Step 2
      await this.page!.click('button:contains("Continue")');
      await this.page!.waitForTimeout(1000);
      console.log('✅ Moved to Step 2');
      
      // Fill Step 2: Security & Location
      console.log('📝 Filling Step 2: Security & Location...');
      await this.page!.type('input[name="password"]', 'password123');
      await this.page!.type('input[name="confirmPassword"]', 'password123');
      await this.page!.type('input[name="address"]', '123 Main St');
      await this.page!.type('input[name="city"]', 'San Francisco');
      await this.page!.type('input[name="zipCode"]', '94105');
      
      // Click continue to Step 3
      await this.page!.click('button:contains("Continue")');
      await this.page!.waitForTimeout(1000);
      console.log('✅ Moved to Step 3');
      
      // Fill Step 3: Preferences & Agreements
      console.log('📝 Filling Step 3: Agreements...');
      await this.page!.click('input[name="agreeTerms"]');
      
      // Submit the form
      console.log('🚀 Submitting customer registration form...');
      await this.page!.click('button[type="submit"]');
      
      // Wait for response
      await this.page!.waitForTimeout(3000);
      
      // Check if registration was successful
      const currentUrl = this.page!.url();
      console.log('📍 Current URL after submission:', currentUrl);
      
      // Check local storage for token
      const token = await this.page!.evaluate(() => localStorage.getItem('token'));
      const user = await this.page!.evaluate(() => localStorage.getItem('user'));
      
      if (token && user) {
        console.log('✅ Customer registration successful!');
        console.log('🎫 Token stored in localStorage');
        console.log('👤 User data:', JSON.parse(user));
        return true;
      } else {
        console.log('❌ Customer registration failed - no token found');
        return false;
      }
      
    } catch (error) {
      console.log('❌ Customer registration test failed:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async testExpertRegistration(): Promise<boolean> {
    console.log('\n🧪 Testing Expert Registration Flow...');
    
    try {
      // Clear localStorage from previous test
      await this.page!.evaluate(() => {
        localStorage.clear();
      });
      
      // Navigate to expert registration page
      console.log('📱 Navigating to expert registration page...');
      await this.page!.goto(`${this.frontendUrl}/register/expert`, { waitUntil: 'networkidle0' });
      
      // Wait for the form to load
      await this.page!.waitForSelector('form', { timeout: 5000 });
      console.log('✅ Expert registration form loaded');
      
      // Fill Step 1: Basic Information
      console.log('📝 Filling Step 1: Basic Information...');
      await this.page!.type('input[name="firstName"]', 'Jane');
      await this.page!.type('input[name="lastName"]', 'Smith');
      await this.page!.type('input[name="email"]', 'jane.smith.test@example.com');
      await this.page!.type('input[name="phone"]', '555-0124');
      await this.page!.type('input[name="businessName"]', 'Smith Services');
      await this.page!.select('select[name="businessType"]', 'individual');
      await this.page!.type('input[name="password"]', 'password123');
      await this.page!.type('input[name="confirmPassword"]', 'password123');
      
      // Click continue to Step 2
      const step1ContinueButton = await this.page!.$('button:contains("Continue to Professional Info")');
      if (step1ContinueButton) {
        await step1ContinueButton.click();
      } else {
        // Try alternative selector
        await this.page!.click('button[type="button"]');
      }
      await this.page!.waitForTimeout(1000);
      console.log('✅ Moved to Step 2');
      
      // Fill Step 2: Professional Information
      console.log('📝 Filling Step 2: Professional Information...');
      await this.page!.select('select[name="experience"]', '2-5');
      await this.page!.type('input[name="hourlyRate"]', '75');
      await this.page!.type('input[name="skills"]', 'Plumbing, Electrical, Home Maintenance');
      await this.page!.type('textarea[name="description"]', 'Professional home services expert with excellent track record.');
      
      // Skip to final step for testing
      // Click continue multiple times to get to final step
      for (let i = 0; i < 3; i++) {
        try {
          const continueButtons = await this.page!.$$('button:contains("Continue"), button:contains("→"), button:contains("Final")');
          if (continueButtons.length > 0) {
            await continueButtons[0].click();
            await this.page!.waitForTimeout(1000);
          }
        } catch (e) {
          // Continue if button not found
        }
      }
      
      // Try to find and check the terms agreement
      try {
        await this.page!.click('input[name="agreeTerms"]');
        console.log('✅ Agreed to terms');
      } catch (e) {
        console.log('⚠️ Terms checkbox not found, continuing...');
      }
      
      // Submit the form
      console.log('🚀 Submitting expert registration form...');
      const submitButton = await this.page!.$('button[type="submit"], button:contains("Start Expert Journey")');
      if (submitButton) {
        await submitButton.click();
      } else {
        // Fallback: click any submit-looking button
        await this.page!.click('button:last-of-type');
      }
      
      // Wait for response
      await this.page!.waitForTimeout(3000);
      
      // Check if registration was successful
      const token = await this.page!.evaluate(() => localStorage.getItem('token'));
      const user = await this.page!.evaluate(() => localStorage.getItem('user'));
      
      if (token && user) {
        console.log('✅ Expert registration successful!');
        console.log('🎫 Token stored in localStorage');
        console.log('👤 User data:', JSON.parse(user));
        return true;
      } else {
        console.log('❌ Expert registration failed - no token found');
        return false;
      }
      
    } catch (error) {
      console.log('❌ Expert registration test failed:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async testLogin(): Promise<boolean> {
    console.log('\n🧪 Testing Login Flow...');
    
    try {
      // Clear localStorage
      await this.page!.evaluate(() => {
        localStorage.clear();
      });
      
      // Navigate to login page
      console.log('📱 Navigating to login page...');
      await this.page!.goto(`${this.frontendUrl}/login`, { waitUntil: 'networkidle0' });
      
      // Wait for the form to load
      await this.page!.waitForSelector('form', { timeout: 5000 });
      console.log('✅ Login form loaded');
      
      // Fill login form
      console.log('📝 Filling login form...');
      await this.page!.type('input[name="email"]', 'john.doe.test@example.com');
      await this.page!.type('input[name="password"]', 'password123');
      
      // Submit the form
      console.log('🚀 Submitting login form...');
      await this.page!.click('button[type="submit"]');
      
      // Wait for response
      await this.page!.waitForTimeout(3000);
      
      // Check if login was successful
      const token = await this.page!.evaluate(() => localStorage.getItem('token'));
      const user = await this.page!.evaluate(() => localStorage.getItem('user'));
      
      if (token && user) {
        console.log('✅ Login successful!');
        console.log('🎫 Token stored in localStorage');
        console.log('👤 User data:', JSON.parse(user));
        return true;
      } else {
        console.log('❌ Login failed - no token found');
        return false;
      }
      
    } catch (error) {
      console.log('❌ Login test failed:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async checkBackendHealth(): Promise<boolean> {
    console.log('\n🏥 Checking backend health...');
    try {
      const response = await fetch(`${this.backendUrl}/health`);
      const data = await response.json();
      if (data.status === 'healthy') {
        console.log('✅ Backend is healthy');
        return true;
      } else {
        console.log('❌ Backend health check failed');
        return false;
      }
    } catch (error) {
      console.log('❌ Backend is not responding:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async checkFrontendHealth(): Promise<boolean> {
    console.log('🌐 Checking frontend health...');
    try {
      await this.page!.goto(this.frontendUrl, { waitUntil: 'networkidle0' });
      const title = await this.page!.title();
      console.log(`✅ Frontend is healthy - Title: ${title}`);
      return true;
    } catch (error) {
      console.log('❌ Frontend is not responding:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async runFullIntegrationTest(): Promise<IntegrationTestResults> {
    console.log('🎯 Starting Full Integration Test Suite');
    console.log('=====================================');
    
    const results: IntegrationTestResults = {
      backendHealth: false,
      frontendHealth: false,
      customerRegistration: false,
      expertRegistration: false,
      login: false
    };
    
    try {
      await this.setup();
      
      // Health checks
      results.backendHealth = await this.checkBackendHealth();
      results.frontendHealth = await this.checkFrontendHealth();
      
      if (!results.backendHealth || !results.frontendHealth) {
        console.log('❌ Health checks failed. Aborting tests.');
        return results;
      }
      
      // Registration tests
      results.customerRegistration = await this.testCustomerRegistration();
      results.expertRegistration = await this.testExpertRegistration();
      
      // Login test
      results.login = await this.testLogin();
      
      return results;
      
    } catch (error) {
      console.log('💥 Integration test suite crashed:', error instanceof Error ? error.message : String(error));
      return results;
    } finally {
      if (this.browser) {
        await this.browser.close();
      }
    }
  }

  async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

// Run the test
async function main(): Promise<void> {
  const tester = new IntegrationTester();
  
  try {
    const results = await tester.runFullIntegrationTest();
    
    // Print results
    console.log('\n📊 Integration Test Results');
    console.log('===========================');
    console.log(`Backend Health: ${results.backendHealth ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Frontend Health: ${results.frontendHealth ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Customer Registration: ${results.customerRegistration ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Expert Registration: ${results.expertRegistration ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Login Flow: ${results.login ? '✅ PASS' : '❌ FAIL'}`);
    
    const totalTests = Object.keys(results).length;
    const passedTests = Object.values(results).filter(Boolean).length;
    console.log(`\nOverall: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 All integration tests passed! Registration and login are working correctly.');
    } else {
      console.log('\n⚠️ Some integration tests failed. Please check the frontend-backend integration.');
    }
    
  } catch (error) {
    console.error('💥 Integration test execution failed:', error);
  } finally {
    await tester.cleanup();
    process.exit(0);
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n👋 Integration tests interrupted');
  process.exit(0);
});

// Run the tests
main();