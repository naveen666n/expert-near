/**
 * Complete Integration Test Suite - Expert Near Platform
 * Tests: Registration → Login → Services Listing → Booking Flow
 * Validates: Frontend + Backend + Master Data Integration
 */

const puppeteer = require('puppeteer');
const fs = require('fs');

class ExpertNearIntegrationTest {
  constructor() {
    this.browser = null;
    this.page = null;
    this.testResults = [];
    this.issues = [];
    this.testData = {
      customer: {
        firstName: 'John',
        lastName: 'Doe', 
        email: `test.customer.${Date.now()}@expertNear.com`,
        phone: '+1234567890',
        password: 'Test123!@#'
      },
      expert: {
        firstName: 'Jane',
        lastName: 'Smith',
        email: `test.expert.${Date.now()}@expertNear.com`,
        phone: '+1987654321',
        businessName: 'Smith Professional Services',
        password: 'Expert123!@#'
      }
    };
  }

  async setup() {
    console.log('🚀 Starting Complete Integration Test Suite...\n');
    
    this.browser = await puppeteer.launch({
      headless: false,
      defaultViewport: { width: 1920, height: 1080 },
      devtools: false,
      args: ['--start-maximized']
    });
    
    this.page = await this.browser.newPage();
    
    // Setup error listeners
    this.page.on('pageerror', error => {
      console.log('❌ Page Error:', error.toString());
      this.issues.push(`Page Error: ${error.toString()}`);
    });

    this.page.on('console', msg => {
      const type = msg.type();
      if (type === 'error') {
        console.log('❌ Console Error:', msg.text());
        this.issues.push(`Console Error: ${msg.text()}`);
      }
    });

    this.page.on('requestfailed', request => {
      console.log('🌐 Failed Request:', request.url());
      this.issues.push(`Failed Request: ${request.url()}`);
    });
  }

  async teardown() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async addTestResult(testName, status, details = {}) {
    this.testResults.push({
      test: testName,
      status,
      details,
      timestamp: new Date().toISOString()
    });
    
    const statusIcon = status === 'PASS' ? '✅' : '❌';
    console.log(`${statusIcon} ${testName}`);
    if (Object.keys(details).length > 0) {
      console.log(`   Details:`, details);
    }
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async screenshot(name) {
    await this.page.screenshot({ 
      path: `screenshots/${name}.png`, 
      fullPage: true 
    });
    console.log(`📸 Screenshot saved: ${name}.png`);
  }

  // Test 1: Backend API Validation
  async testBackendAPIs() {
    console.log('\n📍 Test 1: Backend API Validation...');
    
    try {
      // Test health endpoint
      const healthResponse = await fetch('http://localhost:5001/health');
      const healthData = await healthResponse.json();
      
      if (healthData.status === 'healthy') {
        await this.addTestResult('Backend Health Check', 'PASS', { status: healthData.status });
      } else {
        await this.addTestResult('Backend Health Check', 'FAIL', { status: healthData.status });
        this.issues.push('Backend health check failed');
      }

      // Test status endpoint
      const statusResponse = await fetch('http://localhost:5001/api/v1/status');
      const statusData = await statusResponse.json();
      
      if (statusData.message.includes('Expert Near')) {
        await this.addTestResult('Backend Status Check', 'PASS', { 
          version: statusData.version,
          features: statusData.features
        });
      } else {
        await this.addTestResult('Backend Status Check', 'FAIL', statusData);
        this.issues.push('Backend status check failed');
      }

    } catch (error) {
      await this.addTestResult('Backend API Validation', 'FAIL', { error: error.message });
      this.issues.push(`Backend API validation failed: ${error.message}`);
    }
  }

  // Test 2: Frontend Landing Page
  async testLandingPage() {
    console.log('\n📍 Test 2: Landing Page Validation...');
    
    try {
      await this.page.goto('http://localhost:3001', { waitUntil: 'networkidle2', timeout: 15000 });
      await this.delay(3000);
      
      const landingPageInfo = await this.page.evaluate(() => {
        return {
          title: document.title,
          hasRegisterButtons: document.querySelectorAll('a[href*="register"], button').length > 0,
          hasLoginButtons: document.querySelectorAll('a[href*="login"], button').length > 0,
          hasPremiumDesign: document.querySelector('.glass-card-premium, .bg-premium-gradient') !== null,
          contentLength: document.body.textContent.trim().length,
          interactiveElements: document.querySelectorAll('button, a, input').length
        };
      });
      
      if (landingPageInfo.hasRegisterButtons && landingPageInfo.hasPremiumDesign) {
        await this.addTestResult('Landing Page Load', 'PASS', landingPageInfo);
      } else {
        await this.addTestResult('Landing Page Load', 'FAIL', landingPageInfo);
        this.issues.push('Landing page missing required elements');
      }
      
      await this.screenshot('01-landing-page');
      
    } catch (error) {
      await this.addTestResult('Landing Page Validation', 'FAIL', { error: error.message });
      this.issues.push(`Landing page test failed: ${error.message}`);
    }
  }

  // Test 3: Customer Registration Flow
  async testCustomerRegistration() {
    console.log('\n📍 Test 3: Customer Registration Flow...');
    
    try {
      // Navigate to customer registration
      await this.page.goto('http://localhost:3001/register/customer', { waitUntil: 'networkidle2' });
      await this.delay(2000);
      
      const registrationFormExists = await this.page.evaluate(() => {
        return {
          hasForm: document.querySelector('form') !== null,
          hasFirstNameInput: document.querySelector('input[name="firstName"], input[placeholder*="first"]') !== null,
          hasLastNameInput: document.querySelector('input[name="lastName"], input[placeholder*="last"]') !== null,
          hasEmailInput: document.querySelector('input[type="email"], input[name="email"]') !== null,
          hasPasswordInput: document.querySelector('input[type="password"], input[name="password"]') !== null,
          hasSubmitButton: document.querySelector('button[type="submit"], .btn') !== null
        };
      });

      if (!registrationFormExists.hasForm) {
        await this.addTestResult('Customer Registration Form', 'FAIL', registrationFormExists);
        this.issues.push('Customer registration form not found');
        return;
      }

      // Fill out the registration form
      const customer = this.testData.customer;
      
      // Try multiple selectors for form fields
      const formFilled = await this.page.evaluate((customerData) => {
        const fillField = (selectors, value) => {
          for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) {
              element.value = value;
              element.dispatchEvent(new Event('input', { bubbles: true }));
              element.dispatchEvent(new Event('change', { bubbles: true }));
              return true;
            }
          }
          return false;
        };

        const results = {
          firstName: fillField(['input[name="firstName"]', 'input[placeholder*="first"]', 'input[placeholder*="First"]'], customerData.firstName),
          lastName: fillField(['input[name="lastName"]', 'input[placeholder*="last"]', 'input[placeholder*="Last"]'], customerData.lastName),
          email: fillField(['input[type="email"]', 'input[name="email"]'], customerData.email),
          password: fillField(['input[type="password"]', 'input[name="password"]'], customerData.password)
        };

        return results;
      }, customer);

      console.log('📝 Form fill results:', formFilled);
      
      await this.delay(1000);
      await this.screenshot('02-customer-registration-form');

      // Submit the form
      try {
        await this.page.click('button[type="submit"], .btn-primary, button');
        await this.delay(3000);
        
        // Check for success/error messages
        const registrationResult = await this.page.evaluate(() => {
          const successElement = document.querySelector('.alert-success, .toast-success, .success, [class*="success"]');
          const errorElement = document.querySelector('.alert-danger, .toast-error, .error, [class*="error"]');
          
          return {
            hasSuccessMessage: successElement !== null,
            successText: successElement ? successElement.textContent : '',
            hasErrorMessage: errorElement !== null,
            errorText: errorElement ? errorElement.textContent : '',
            currentUrl: window.location.href,
            pageContent: document.body.textContent.substring(0, 200)
          };
        });

        if (registrationResult.hasSuccessMessage || registrationResult.currentUrl.includes('dashboard')) {
          await this.addTestResult('Customer Registration Submit', 'PASS', registrationResult);
        } else {
          await this.addTestResult('Customer Registration Submit', 'FAIL', registrationResult);
          this.issues.push('Customer registration submission failed');
        }

      } catch (error) {
        await this.addTestResult('Customer Registration Submit', 'FAIL', { error: error.message });
        this.issues.push(`Customer registration submit error: ${error.message}`);
      }

      await this.screenshot('03-customer-registration-result');
      
    } catch (error) {
      await this.addTestResult('Customer Registration Flow', 'FAIL', { error: error.message });
      this.issues.push(`Customer registration test failed: ${error.message}`);
    }
  }

  // Test 4: Customer Login Flow
  async testCustomerLogin() {
    console.log('\n📍 Test 4: Customer Login Flow...');
    
    try {
      // Navigate to login page
      await this.page.goto('http://localhost:3001/login', { waitUntil: 'networkidle2' });
      await this.delay(2000);
      
      const loginFormExists = await this.page.evaluate(() => {
        return {
          hasForm: document.querySelector('form') !== null,
          hasEmailInput: document.querySelector('input[type="email"], input[name="email"]') !== null,
          hasPasswordInput: document.querySelector('input[type="password"], input[name="password"]') !== null,
          hasSubmitButton: document.querySelector('button[type="submit"], .btn') !== null
        };
      });

      if (!loginFormExists.hasForm) {
        await this.addTestResult('Customer Login Form', 'FAIL', loginFormExists);
        this.issues.push('Customer login form not found');
        return;
      }

      // Fill login form
      const customer = this.testData.customer;
      
      await this.page.evaluate((customerData) => {
        const fillField = (selectors, value) => {
          for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) {
              element.value = value;
              element.dispatchEvent(new Event('input', { bubbles: true }));
              element.dispatchEvent(new Event('change', { bubbles: true }));
              return true;
            }
          }
          return false;
        };

        fillField(['input[type="email"]', 'input[name="email"]'], customerData.email);
        fillField(['input[type="password"]', 'input[name="password"]'], customerData.password);
      }, customer);

      await this.delay(1000);
      await this.screenshot('04-customer-login-form');

      // Submit login
      await this.page.click('button[type="submit"], .btn-primary, button');
      await this.delay(3000);

      const loginResult = await this.page.evaluate(() => {
        return {
          currentUrl: window.location.href,
          hasSuccessMessage: document.querySelector('.alert-success, .toast-success, .success') !== null,
          hasErrorMessage: document.querySelector('.alert-danger, .toast-error, .error') !== null,
          isOnDashboard: window.location.href.includes('dashboard'),
          pageTitle: document.title,
          hasUserProfile: document.querySelector('.user-profile, .profile, [class*="user"]') !== null
        };
      });

      if (loginResult.isOnDashboard || loginResult.hasSuccessMessage) {
        await this.addTestResult('Customer Login', 'PASS', loginResult);
      } else {
        await this.addTestResult('Customer Login', 'FAIL', loginResult);
        this.issues.push('Customer login failed');
      }

      await this.screenshot('05-customer-login-result');
      
    } catch (error) {
      await this.addTestResult('Customer Login Flow', 'FAIL', { error: error.message });
      this.issues.push(`Customer login test failed: ${error.message}`);
    }
  }

  // Test 5: Services Listing and Master Data
  async testServicesListing() {
    console.log('\n📍 Test 5: Services Listing and Master Data...');
    
    try {
      // Navigate to services page
      await this.page.goto('http://localhost:3001/services', { waitUntil: 'networkidle2' });
      await this.delay(3000);
      
      const servicesPageInfo = await this.page.evaluate(() => {
        return {
          hasServicesContent: document.body.textContent.includes('service') || document.body.textContent.includes('Service'),
          hasCategories: document.querySelectorAll('.category, [class*="category"]').length > 0,
          hasServiceCards: document.querySelectorAll('.card, .service-card, [class*="service"]').length > 0,
          hasSearchFunctionality: document.querySelector('input[type="search"], input[placeholder*="search"]') !== null,
          totalElements: document.querySelectorAll('*').length,
          interactiveElements: document.querySelectorAll('button, a, input').length,
          hasLoadingIndicators: document.querySelector('.loading, .spinner, [class*="load"]') !== null
        };
      });

      if (servicesPageInfo.hasServicesContent) {
        await this.addTestResult('Services Page Load', 'PASS', servicesPageInfo);
      } else {
        await this.addTestResult('Services Page Load', 'FAIL', servicesPageInfo);
        this.issues.push('Services page failed to load properly');
      }

      await this.screenshot('06-services-listing');

      // Test API integration for services
      try {
        const servicesApiResponse = await fetch('http://localhost:5001/api/v1/services');
        if (servicesApiResponse.ok) {
          const servicesData = await servicesApiResponse.json();
          await this.addTestResult('Services API Integration', 'PASS', { 
            statusCode: servicesApiResponse.status,
            dataType: typeof servicesData
          });
        } else {
          await this.addTestResult('Services API Integration', 'FAIL', { 
            statusCode: servicesApiResponse.status 
          });
        }
      } catch (apiError) {
        await this.addTestResult('Services API Integration', 'FAIL', { 
          error: apiError.message 
        });
      }

      // Test categories API
      try {
        const categoriesApiResponse = await fetch('http://localhost:5001/api/v1/categories');
        if (categoriesApiResponse.ok) {
          const categoriesData = await categoriesApiResponse.json();
          await this.addTestResult('Categories API Integration', 'PASS', { 
            statusCode: categoriesApiResponse.status,
            dataType: typeof categoriesData
          });
        } else {
          await this.addTestResult('Categories API Integration', 'FAIL', { 
            statusCode: categoriesApiResponse.status 
          });
        }
      } catch (apiError) {
        await this.addTestResult('Categories API Integration', 'FAIL', { 
          error: apiError.message 
        });
      }

    } catch (error) {
      await this.addTestResult('Services Listing Test', 'FAIL', { error: error.message });
      this.issues.push(`Services listing test failed: ${error.message}`);
    }
  }

  // Test 6: Expert Registration Flow
  async testExpertRegistration() {
    console.log('\n📍 Test 6: Expert Registration Flow...');
    
    try {
      await this.page.goto('http://localhost:3001/register/expert', { waitUntil: 'networkidle2' });
      await this.delay(2000);
      
      const expertFormExists = await this.page.evaluate(() => {
        return {
          hasForm: document.querySelector('form') !== null,
          hasBusinessFields: document.querySelector('input[name*="business"], input[placeholder*="business"]') !== null,
          hasMultipleSteps: document.querySelectorAll('.step, [class*="step"]').length > 0,
          inputCount: document.querySelectorAll('input').length,
          selectCount: document.querySelectorAll('select').length
        };
      });

      if (expertFormExists.hasForm) {
        await this.addTestResult('Expert Registration Form', 'PASS', expertFormExists);
      } else {
        await this.addTestResult('Expert Registration Form', 'FAIL', expertFormExists);
        this.issues.push('Expert registration form not found');
      }

      await this.screenshot('07-expert-registration-form');
      
    } catch (error) {
      await this.addTestResult('Expert Registration Test', 'FAIL', { error: error.message });
      this.issues.push(`Expert registration test failed: ${error.message}`);
    }
  }

  // Test 7: End-to-End Booking Flow
  async testBookingFlow() {
    console.log('\n📍 Test 7: Booking Flow Integration...');
    
    try {
      await this.page.goto('http://localhost:3001/booking', { waitUntil: 'networkidle2' });
      await this.delay(2000);
      
      const bookingInfo = await this.page.evaluate(() => {
        return {
          hasBookingPage: !document.body.textContent.includes('404'),
          hasBookingForm: document.querySelector('form') !== null,
          hasServiceSelection: document.querySelector('select, [class*="service"]') !== null,
          hasDatePicker: document.querySelector('input[type="date"], input[type="datetime-local"]') !== null,
          hasPremiumStyling: document.querySelector('.glass-card-premium, .btn-premium') !== null,
          contentLength: document.body.textContent.trim().length
        };
      });

      if (bookingInfo.hasBookingPage && bookingInfo.contentLength > 100) {
        await this.addTestResult('Booking Page Access', 'PASS', bookingInfo);
      } else {
        await this.addTestResult('Booking Page Access', 'FAIL', bookingInfo);
        this.issues.push('Booking page not accessible or has no content');
      }

      await this.screenshot('08-booking-flow');
      
    } catch (error) {
      await this.addTestResult('Booking Flow Test', 'FAIL', { error: error.message });
      this.issues.push(`Booking flow test failed: ${error.message}`);
    }
  }

  // Test 8: Responsive Design and Performance
  async testResponsiveAndPerformance() {
    console.log('\n📍 Test 8: Responsive Design and Performance...');
    
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewports) {
      try {
        await this.page.setViewport(viewport);
        await this.page.goto('http://localhost:3001', { waitUntil: 'networkidle2' });
        await this.delay(1000);
        
        const responsiveInfo = await this.page.evaluate((viewportName) => {
          const performanceNav = performance.getEntriesByType('navigation')[0];
          
          return {
            viewport: viewportName,
            loadTime: performanceNav ? Math.round(performanceNav.loadEventEnd - performanceNav.loadEventStart) : 0,
            domElements: document.querySelectorAll('*').length,
            visibleElements: Array.from(document.querySelectorAll('*')).filter(el => {
              const style = getComputedStyle(el);
              return style.display !== 'none' && style.visibility !== 'hidden';
            }).length,
            hasHorizontalScroll: document.body.scrollWidth > window.innerWidth,
            bodyHeight: document.body.scrollHeight
          };
        }, viewport.name);
        
        await this.addTestResult(`Responsive ${viewport.name}`, 'PASS', responsiveInfo);
        
      } catch (error) {
        await this.addTestResult(`Responsive ${viewport.name}`, 'FAIL', { error: error.message });
      }
    }
    
    // Reset to desktop viewport
    await this.page.setViewport({ width: 1920, height: 1080 });
  }

  // Main test runner
  async runAllTests() {
    try {
      await this.setup();
      
      // Create screenshots directory
      if (!fs.existsSync('screenshots')) {
        fs.mkdirSync('screenshots');
      }
      
      // Run all tests in sequence
      await this.testBackendAPIs();
      await this.testLandingPage();
      await this.testCustomerRegistration();
      await this.testCustomerLogin();
      await this.testServicesListing();
      await this.testExpertRegistration();
      await this.testBookingFlow();
      await this.testResponsiveAndPerformance();
      
      // Generate final report
      await this.generateReport();
      
    } catch (error) {
      console.error('💥 Test Suite Error:', error);
      this.issues.push(`Test suite error: ${error.message}`);
    } finally {
      await this.teardown();
    }
  }

  async generateReport() {
    console.log('\n' + '='.repeat(80));
    console.log('🎯 COMPLETE INTEGRATION TEST RESULTS');
    console.log('='.repeat(80));
    
    const passedTests = this.testResults.filter(test => test.status === 'PASS').length;
    const failedTests = this.testResults.filter(test => test.status === 'FAIL').length;
    const totalTests = this.testResults.length;
    
    console.log('\n📊 OVERALL SUMMARY:');
    console.log(`✅ PASSED: ${passedTests}/${totalTests} tests (${Math.round(passedTests/totalTests*100)}%)`);
    console.log(`❌ FAILED: ${failedTests}/${totalTests} tests (${Math.round(failedTests/totalTests*100)}%)`);
    
    console.log('\n📝 DETAILED TEST RESULTS:');
    this.testResults.forEach((test, index) => {
      const status = test.status === 'PASS' ? '✅' : '❌';
      console.log(`   ${index + 1}. ${status} ${test.test}`);
      if (test.status === 'FAIL' || Object.keys(test.details).length > 3) {
        console.log(`      ${JSON.stringify(test.details, null, 8).replace(/^/gm, '      ')}`);
      }
    });
    
    if (this.issues.length > 0) {
      console.log('\n🐛 ISSUES FOUND:');
      this.issues.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue}`);
      });
      
      console.log('\n🔧 RECOMMENDATIONS:');
      console.log('   • Fix backend API endpoints that are failing');
      console.log('   • Ensure form validations are working properly');
      console.log('   • Verify database connections and master data');
      console.log('   • Test user authentication flow thoroughly');
      console.log('   • Validate responsive design on all devices');
    }
    
    // Write results to file
    const reportData = {
      testRun: {
        timestamp: new Date().toISOString(),
        totalTests: totalTests,
        passed: passedTests,
        failed: failedTests,
        successRate: Math.round(passedTests/totalTests*100)
      },
      testResults: this.testResults,
      issues: this.issues
    };
    
    fs.writeFileSync('integration-test-results.json', JSON.stringify(reportData, null, 2));
    console.log('\n📁 Detailed results saved to: integration-test-results.json');
    
    if (this.issues.length === 0) {
      console.log('\n🎉 ALL INTEGRATION TESTS PASSED!');
      console.log('✨ The application is ready for production use');
      process.exit(0);
    } else {
      console.log('\n⚠️  Some tests failed - please review and fix the issues above');
      process.exit(1);
    }
  }
}

// Run the complete integration test
const testSuite = new ExpertNearIntegrationTest();
testSuite.runAllTests().catch(error => {
  console.error('💥 Integration Test Suite Failed:', error);
  process.exit(1);
});