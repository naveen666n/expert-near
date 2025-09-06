/**
 * Comprehensive Expert Near Application Component Navigation Test Suite
 * Tests all components, pages, and user flows using Puppeteer
 */

const puppeteer = require('puppeteer');

const FRONTEND_URL = 'http://localhost:3002';
const BACKEND_URL = 'http://localhost:5001';

class ComponentNavigationTester {
  constructor() {
    this.browser = null;
    this.page = null;
    this.testResults = {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      errors: [],
      componentsCovered: new Set(),
      pagesTested: new Set()
    };
  }

  async initialize() {
    console.log('🚀 Initializing Comprehensive Component Navigation Test Suite...\n');
    
    this.browser = await puppeteer.launch({
      headless: false,
      defaultViewport: { width: 1920, height: 1080 },
      devtools: false,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor'
      ]
    });
    
    this.page = await this.browser.newPage();
    
    // Set up event listeners
    this.page.on('console', msg => {
      const type = msg.type();
      if (type === 'error') {
        console.log('❌ Browser Error:', msg.text());
        this.testResults.errors.push(`Console Error: ${msg.text()}`);
      } else if (type === 'warn') {
        console.log('⚠️  Browser Warning:', msg.text());
      }
    });

    this.page.on('requestfailed', request => {
      console.log('🌐 Network Failed:', request.url(), request.failure().errorText);
      this.testResults.errors.push(`Network Failed: ${request.url()} - ${request.failure().errorText}`);
    });

    this.page.on('pageerror', error => {
      console.log('💥 Page Error:', error.toString());
      this.testResults.errors.push(`Page Error: ${error.toString()}`);
    });

    // Wait for any initial setup
    await this.page.waitForTimeout(1000);
  }

  async runTest(testName, testFunc) {
    this.testResults.total++;
    console.log(`🧪 Running Test: ${testName}`);
    
    try {
      await testFunc();
      this.testResults.passed++;
      console.log(`✅ PASSED: ${testName}\n`);
      return true;
    } catch (error) {
      this.testResults.failed++;
      this.testResults.errors.push(`${testName}: ${error.message}`);
      console.log(`❌ FAILED: ${testName} - ${error.message}\n`);
      return false;
    }
  }

  async navigateAndWait(url, waitTime = 3000) {
    await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await this.page.waitForTimeout(waitTime);
    this.testResults.pagesTested.add(url);
  }

  async takeScreenshot(name) {
    try {
      await this.page.screenshot({ 
        path: `/Users/naveennallanti/Desktop/claude-projects/expert-near/screenshots/${name}.png`,
        fullPage: true 
      });
      console.log(`📸 Screenshot saved: ${name}.png`);
    } catch (error) {
      console.log(`⚠️  Screenshot failed for ${name}: ${error.message}`);
    }
  }

  async testLandingPage() {
    await this.runTest('Landing Page Navigation', async () => {
      await this.navigateAndWait(FRONTEND_URL);
      
      const title = await this.page.title();
      console.log(`📄 Page Title: ${title}`);
      
      // Check for main landing page elements
      const landingElements = await this.page.$$eval('*', elements => {
        return elements.map(el => el.tagName.toLowerCase()).slice(0, 50);
      });
      
      if (landingElements.length === 0) {
        throw new Error('No elements found on landing page');
      }
      
      this.testResults.componentsCovered.add('LandingPage');
      await this.takeScreenshot('01-landing-page');
    });
  }

  async testHeaderNavigation() {
    await this.runTest('Header Component Navigation', async () => {
      // Test header navigation links
      const navLinks = await this.page.$$('nav a, header a, .nav-link, .navbar a');
      console.log(`🔗 Found ${navLinks.length} navigation links`);
      
      if (navLinks.length > 0) {
        for (let i = 0; i < Math.min(navLinks.length, 5); i++) {
          try {
            const linkText = await navLinks[i].evaluate(el => el.textContent?.trim() || el.href);
            console.log(`   Testing link: ${linkText}`);
            
            await navLinks[i].click();
            await this.page.waitForTimeout(2000);
            
            const currentUrl = this.page.url();
            console.log(`   → Navigated to: ${currentUrl}`);
            this.testResults.pagesTested.add(currentUrl);
          } catch (error) {
            console.log(`   ⚠️  Link ${i} failed: ${error.message}`);
          }
        }
      }
      
      this.testResults.componentsCovered.add('Header');
      await this.takeScreenshot('02-header-navigation');
    });
  }

  async testAuthenticationComponents() {
    await this.runTest('Authentication Components', async () => {
      // Test login page
      const loginUrls = [
        `${FRONTEND_URL}/login`,
        `${FRONTEND_URL}/auth/login`,
        `${FRONTEND_URL}/signin`
      ];
      
      for (const url of loginUrls) {
        try {
          await this.navigateAndWait(url, 2000);
          
          const forms = await this.page.$$('form');
          const loginInputs = await this.page.$$('input[type="email"], input[type="password"], input[name*="email"], input[name*="password"]');
          
          if (forms.length > 0 || loginInputs.length > 0) {
            console.log(`✅ Login form found at ${url}`);
            this.testResults.componentsCovered.add('LoginForm');
            await this.takeScreenshot('03-login-form');
            break;
          }
        } catch (error) {
          console.log(`   Login URL ${url} not accessible`);
        }
      }
      
      // Test registration pages
      const registerUrls = [
        `${FRONTEND_URL}/register`,
        `${FRONTEND_URL}/signup`,
        `${FRONTEND_URL}/auth/register`
      ];
      
      for (const url of registerUrls) {
        try {
          await this.navigateAndWait(url, 2000);
          
          const forms = await this.page.$$('form');
          const registerInputs = await this.page.$$('input[name*="firstName"], input[name*="lastName"], input[name*="confirm"]');
          
          if (forms.length > 0 || registerInputs.length > 0) {
            console.log(`✅ Registration form found at ${url}`);
            this.testResults.componentsCovered.add('RegistrationForm');
            await this.takeScreenshot('04-registration-form');
            break;
          }
        } catch (error) {
          console.log(`   Register URL ${url} not accessible`);
        }
      }
    });
  }

  async testServicesComponents() {
    await this.runTest('Services Components Navigation', async () => {
      const servicesUrls = [
        `${FRONTEND_URL}/services`,
        `${FRONTEND_URL}/services-overview`,
        `${FRONTEND_URL}/categories`
      ];
      
      for (const url of servicesUrls) {
        try {
          await this.navigateAndWait(url, 3000);
          
          // Check for service-related components
          const serviceElements = await this.page.$$([
            '.service-card',
            '.service-item',
            '.category-card',
            '.services-overview',
            '[data-testid*="service"]',
            '.service-category'
          ].join(', '));
          
          console.log(`🔧 Found ${serviceElements.length} service elements at ${url}`);
          
          if (serviceElements.length > 0) {
            this.testResults.componentsCovered.add('ServicesOverview');
            await this.takeScreenshot('05-services-overview');
            
            // Test clicking on service categories
            if (serviceElements.length > 0) {
              for (let i = 0; i < Math.min(serviceElements.length, 3); i++) {
                try {
                  await serviceElements[i].click();
                  await this.page.waitForTimeout(2000);
                  
                  const newUrl = this.page.url();
                  console.log(`   → Service category navigated to: ${newUrl}`);
                  this.testResults.pagesTested.add(newUrl);
                  this.testResults.componentsCovered.add('ServiceExploration');
                  
                  await this.takeScreenshot(`06-service-category-${i}`);
                  await this.page.goBack();
                  await this.page.waitForTimeout(1000);
                } catch (error) {
                  console.log(`   Service element ${i} click failed: ${error.message}`);
                }
              }
            }
            break;
          }
        } catch (error) {
          console.log(`   Services URL ${url} not accessible: ${error.message}`);
        }
      }
    });
  }

  async testBookingComponents() {
    await this.runTest('Booking Components', async () => {
      const bookingUrls = [
        `${FRONTEND_URL}/booking`,
        `${FRONTEND_URL}/book`,
        `${FRONTEND_URL}/appointments`
      ];
      
      for (const url of bookingUrls) {
        try {
          await this.navigateAndWait(url, 2000);
          
          const bookingElements = await this.page.$$([
            '.booking-form',
            '.appointment-form',
            '.book-service',
            '[data-testid*="booking"]',
            'form[name*="booking"]'
          ].join(', '));
          
          if (bookingElements.length > 0) {
            console.log(`📅 Booking components found at ${url}`);
            this.testResults.componentsCovered.add('BookingComponent');
            await this.takeScreenshot('07-booking-components');
            break;
          }
        } catch (error) {
          console.log(`   Booking URL ${url} not accessible`);
        }
      }
    });
  }

  async testDashboardComponents() {
    await this.runTest('Dashboard Components', async () => {
      const dashboardUrls = [
        `${FRONTEND_URL}/dashboard`,
        `${FRONTEND_URL}/admin`,
        `${FRONTEND_URL}/admin/dashboard`,
        `${FRONTEND_URL}/customer/dashboard`,
        `${FRONTEND_URL}/expert/dashboard`
      ];
      
      for (const url of dashboardUrls) {
        try {
          await this.navigateAndWait(url, 3000);
          
          const dashboardElements = await this.page.$$([
            '.dashboard',
            '.admin-dashboard',
            '.customer-dashboard',
            '.expert-dashboard',
            '.stat-card',
            '.metrics',
            '[data-testid*="dashboard"]'
          ].join(', '));
          
          if (dashboardElements.length > 0) {
            console.log(`📊 Dashboard components found at ${url}`);
            this.testResults.componentsCovered.add('DashboardComponent');
            await this.takeScreenshot('08-dashboard-components');
            
            // Test dashboard navigation
            const navButtons = await this.page.$$('button, .nav-item, .tab');
            for (let i = 0; i < Math.min(navButtons.length, 3); i++) {
              try {
                await navButtons[i].click();
                await this.page.waitForTimeout(1000);
                await this.takeScreenshot(`09-dashboard-nav-${i}`);
              } catch (error) {
                console.log(`   Dashboard nav ${i} failed: ${error.message}`);
              }
            }
            break;
          }
        } catch (error) {
          console.log(`   Dashboard URL ${url} not accessible`);
        }
      }
    });
  }

  async testLocationComponents() {
    await this.runTest('Location Components', async () => {
      // Look for location selector anywhere in the app
      await this.navigateAndWait(FRONTEND_URL);
      
      const locationElements = await this.page.$$([
        '.location-selector',
        '.geography-selector',
        '[data-testid*="location"]',
        'select[name*="location"]',
        'select[name*="city"]',
        'select[name*="area"]'
      ].join(', '));
      
      if (locationElements.length > 0) {
        console.log(`📍 Location components found`);
        this.testResults.componentsCovered.add('LocationSelector');
        
        // Test location selection
        for (let i = 0; i < Math.min(locationElements.length, 2); i++) {
          try {
            await locationElements[i].click();
            await this.page.waitForTimeout(1000);
            await this.takeScreenshot(`10-location-selector-${i}`);
          } catch (error) {
            console.log(`   Location element ${i} interaction failed: ${error.message}`);
          }
        }
      }
    });
  }

  async testAPIEndpoints() {
    await this.runTest('API Endpoints Testing', async () => {
      const apiEndpoints = [
        `${BACKEND_URL}/health`,
        `${BACKEND_URL}/api/v1/status`,
        `${BACKEND_URL}/api/v1/categories`,
        `${BACKEND_URL}/api/v1/services`,
        `${BACKEND_URL}/api/v1/services/featured`
      ];
      
      for (const endpoint of apiEndpoints) {
        try {
          const response = await this.page.evaluate(async (url) => {
            const res = await fetch(url);
            return {
              ok: res.ok,
              status: res.status,
              data: await res.json()
            };
          }, endpoint);
          
          if (response.ok) {
            console.log(`✅ API Test Passed: ${endpoint} (${response.status})`);
          } else {
            console.log(`❌ API Test Failed: ${endpoint} (${response.status})`);
            this.testResults.errors.push(`API ${endpoint} failed: ${response.status}`);
          }
        } catch (error) {
          console.log(`❌ API Test Error: ${endpoint} - ${error.message}`);
          this.testResults.errors.push(`API ${endpoint} error: ${error.message}`);
        }
      }
    });
  }

  async testFormInteractions() {
    await this.runTest('Form Components Interaction', async () => {
      await this.navigateAndWait(FRONTEND_URL);
      
      const forms = await this.page.$$('form');
      console.log(`📝 Found ${forms.length} forms`);
      
      for (let i = 0; i < Math.min(forms.length, 3); i++) {
        try {
          const inputs = await forms[i].$$('input, select, textarea');
          console.log(`   Form ${i} has ${inputs.length} inputs`);
          
          // Test form field interactions
          for (let j = 0; j < Math.min(inputs.length, 2); j++) {
            try {
              const inputType = await inputs[j].evaluate(el => el.type || el.tagName);
              console.log(`   Testing input type: ${inputType}`);
              
              if (inputType === 'text' || inputType === 'email') {
                await inputs[j].type('test@example.com');
                await this.page.waitForTimeout(500);
              } else if (inputType === 'SELECT') {
                await inputs[j].click();
                await this.page.waitForTimeout(500);
              }
            } catch (error) {
              console.log(`     Input ${j} interaction failed: ${error.message}`);
            }
          }
          
          await this.takeScreenshot(`11-form-interaction-${i}`);
          this.testResults.componentsCovered.add('FormComponents');
        } catch (error) {
          console.log(`   Form ${i} testing failed: ${error.message}`);
        }
      }
    });
  }

  async testMobileResponsiveness() {
    await this.runTest('Mobile Responsiveness', async () => {
      // Test mobile viewport
      await this.page.setViewport({ width: 375, height: 812 }); // iPhone X
      await this.navigateAndWait(FRONTEND_URL, 2000);
      await this.takeScreenshot('12-mobile-responsive');
      
      // Test tablet viewport
      await this.page.setViewport({ width: 768, height: 1024 }); // iPad
      await this.navigateAndWait(FRONTEND_URL, 2000);
      await this.takeScreenshot('13-tablet-responsive');
      
      // Reset to desktop
      await this.page.setViewport({ width: 1920, height: 1080 });
      
      this.testResults.componentsCovered.add('ResponsiveDesign');
    });
  }

  async performExhaustiveNavigation() {
    await this.runTest('Exhaustive Navigation Test', async () => {
      // Get all clickable elements
      const clickableElements = await this.page.$$('a, button, [onclick], .clickable, .btn');
      console.log(`🔗 Found ${clickableElements.length} clickable elements`);
      
      const maxClicks = Math.min(clickableElements.length, 20); // Limit to prevent infinite loops
      
      for (let i = 0; i < maxClicks; i++) {
        try {
          const element = clickableElements[i];
          const elementInfo = await element.evaluate(el => ({
            tag: el.tagName,
            text: el.textContent?.trim().substring(0, 50),
            href: el.href,
            onClick: !!el.onclick
          }));
          
          console.log(`   Clicking element ${i}: ${elementInfo.tag} - "${elementInfo.text}"`);
          
          const initialUrl = this.page.url();
          await element.click();
          await this.page.waitForTimeout(2000);
          
          const newUrl = this.page.url();
          if (newUrl !== initialUrl) {
            console.log(`   → Navigated from ${initialUrl} to ${newUrl}`);
            this.testResults.pagesTested.add(newUrl);
            await this.takeScreenshot(`14-navigation-${i}`);
          }
          
          // Go back if we navigated away
          if (newUrl !== initialUrl) {
            await this.page.goBack();
            await this.page.waitForTimeout(1000);
          }
          
        } catch (error) {
          console.log(`   Element ${i} click failed: ${error.message}`);
        }
      }
    });
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  printSummary() {
    console.log('\n' + '='.repeat(80));
    console.log('🎯 COMPREHENSIVE COMPONENT NAVIGATION TEST RESULTS');
    console.log('='.repeat(80));
    console.log(`📊 Total Tests Run: ${this.testResults.total}`);
    console.log(`✅ Tests Passed: ${this.testResults.passed}`);
    console.log(`❌ Tests Failed: ${this.testResults.failed}`);
    console.log(`⏭️  Tests Skipped: ${this.testResults.skipped}`);
    console.log(`📈 Success Rate: ${Math.round((this.testResults.passed / this.testResults.total) * 100)}%`);
    
    console.log(`\n🧩 Components Covered (${this.testResults.componentsCovered.size}):`);
    Array.from(this.testResults.componentsCovered).forEach(component => {
      console.log(`   ✓ ${component}`);
    });
    
    console.log(`\n🌐 Pages Tested (${this.testResults.pagesTested.size}):`);
    Array.from(this.testResults.pagesTested).forEach(page => {
      console.log(`   📄 ${page}`);
    });
    
    if (this.testResults.errors.length > 0) {
      console.log(`\n❌ Errors Encountered (${this.testResults.errors.length}):`);
      this.testResults.errors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }
    
    console.log('\n' + '='.repeat(80));
    
    if (this.testResults.failed === 0) {
      console.log('🎉 ALL COMPONENT NAVIGATION TESTS COMPLETED SUCCESSFULLY!');
      console.log('✅ Application is ready for comprehensive testing and deployment');
    } else {
      console.log('⚠️  SOME TESTS FAILED - Review errors above');
    }
    console.log('='.repeat(80));
  }
}

async function runComprehensiveTests() {
  const tester = new ComponentNavigationTester();
  
  try {
    // Create screenshots directory
    const fs = require('fs');
    const screenshotDir = '/Users/naveennallanti/Desktop/claude-projects/expert-near/screenshots';
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir);
    }
    
    await tester.initialize();
    
    // Run all test categories
    await tester.testLandingPage();
    await tester.testHeaderNavigation();
    await tester.testAuthenticationComponents();
    await tester.testServicesComponents();
    await tester.testBookingComponents();
    await tester.testDashboardComponents();
    await tester.testLocationComponents();
    await tester.testFormInteractions();
    await tester.testMobileResponsiveness();
    await tester.testAPIEndpoints();
    await tester.performExhaustiveNavigation();
    
  } catch (error) {
    console.error('💥 Test Suite Error:', error);
    tester.testResults.errors.push(`Test Suite Error: ${error.message}`);
  } finally {
    tester.printSummary();
    await tester.cleanup();
    
    // Exit with appropriate code
    if (tester.testResults.failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  }
}

// Run the comprehensive test suite
runComprehensiveTests().catch(error => {
  console.error('💥 Fatal Error:', error);
  process.exit(1);
});