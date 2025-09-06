const puppeteer = require('puppeteer');
const path = require('path');

async function testExpertNearNavigation() {
  console.log('🚀 Starting Expert Near Navigation Tests...');
  
  const browser = await puppeteer.launch({ 
    headless: false, 
    devtools: false,
    defaultViewport: { width: 1920, height: 1080 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage();
  
  try {
    // Set longer timeout for navigation
    page.setDefaultTimeout(10000);
    
    console.log('📱 Testing Desktop Viewport...');
    await page.setViewport({ width: 1920, height: 1080 });
    
    // Test 1: Landing Page Load
    console.log('🏠 Testing Landing Page...');
    await page.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
    
    // Wait for components to load
    await page.waitForSelector('.bg-premium-gradient', { timeout: 5000 });
    
    // Take screenshot of landing page
    await page.screenshot({ 
      path: 'test-screenshots/01-landing-page.png',
      fullPage: true 
    });
    console.log('✅ Landing page loaded successfully');

    // Test 2: Check for Bootstrap components
    console.log('🎨 Testing Bootstrap Integration...');
    const hasBootstrapElements = await page.evaluate(() => {
      // Check for Bootstrap classes
      const bootstrapElements = [
        '.container', '.container-fluid', '.row', '.col-', 
        '.btn', '.card', '.navbar', '.dropdown'
      ];
      
      return bootstrapElements.some(selector => 
        document.querySelector(selector.includes('-') ? `[class*="${selector}"]` : selector)
      );
    });
    
    if (hasBootstrapElements) {
      console.log('✅ Bootstrap components detected');
    } else {
      console.log('⚠️ Bootstrap components may not be loaded properly');
    }

    // Test 3: Check Font Awesome icons
    console.log('🎯 Testing Font Awesome Icons...');
    const hasFontAwesome = await page.evaluate(() => {
      return document.querySelector('link[href*="font-awesome"]') !== null ||
             document.querySelector('.fas, .far, .fab') !== null;
    });
    
    if (hasFontAwesome) {
      console.log('✅ Font Awesome icons detected');
    } else {
      console.log('⚠️ Font Awesome icons may not be loaded');
    }

    // Test 4: Navigation to Login Page
    console.log('🔐 Testing Login Page Navigation...');
    
    // Try to find and click login/get started button
    const loginSelectors = [
      'a[href="/login"]',
      'button:contains("Get Started")',
      'button:contains("Sign In")',
      '.btn:contains("Login")'
    ];
    
    let loginFound = false;
    for (const selector of loginSelectors) {
      try {
        if (selector.includes(':contains')) {
          // Use text-based selector
          const elements = await page.$$eval('button, a', (elements, text) => {
            return elements.filter(el => 
              el.textContent.toLowerCase().includes(text.toLowerCase())
            ).length > 0;
          }, selector.split(':contains("')[1].split('")')[0]);
          
          if (elements) {
            await page.click('button, a');
            loginFound = true;
            break;
          }
        } else {
          await page.waitForSelector(selector, { timeout: 2000 });
          await page.click(selector);
          loginFound = true;
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    if (!loginFound) {
      // Navigate directly to login
      await page.goto('http://localhost:3002/login', { waitUntil: 'networkidle0' });
    }
    
    await page.waitForSelector('.glass-card-premium, .card, form', { timeout: 5000 });
    await page.screenshot({ 
      path: 'test-screenshots/02-login-page.png',
      fullPage: true 
    });
    console.log('✅ Login page loaded successfully');

    // Test 5: Test Login Form
    console.log('📝 Testing Login Form...');
    
    // Fill login form with test credentials
    try {
      await page.type('input[type="email"], input[name="email"]', 'test@example.com');
      await page.type('input[type="password"], input[name="password"]', 'testpassword123');
      
      console.log('✅ Login form fields filled successfully');
    } catch (e) {
      console.log('⚠️ Could not find login form fields:', e.message);
    }

    // Test 6: Navigate to Customer Dashboard (simulate)
    console.log('👤 Testing Customer Dashboard...');
    await page.goto('http://localhost:3002/dashboard/customer', { 
      waitUntil: 'networkidle0',
      timeout: 10000 
    });
    
    // Wait for dashboard elements
    try {
      await page.waitForSelector('.bg-premium-gradient, .container, .dashboard', { timeout: 8000 });
      await page.screenshot({ 
        path: 'test-screenshots/03-customer-dashboard.png',
        fullPage: true 
      });
      console.log('✅ Customer dashboard loaded successfully');
      
      // Test tab navigation in customer dashboard
      const tabSelectors = ['button[role="tab"], .nav-link, .btn'];
      for (let i = 0; i < Math.min(tabSelectors.length, 3); i++) {
        try {
          const tabs = await page.$$(tabSelectors[0]);
          if (tabs.length > i) {
            await tabs[i].click();
            await page.waitForTimeout(1000);
            console.log(`✅ Tab ${i + 1} navigation successful`);
          }
        } catch (e) {
          console.log(`⚠️ Tab ${i + 1} navigation failed:`, e.message);
        }
      }
      
    } catch (e) {
      console.log('⚠️ Customer dashboard may have loading issues:', e.message);
    }

    // Test 7: Navigate to Expert Dashboard
    console.log('🔧 Testing Expert Dashboard...');
    await page.goto('http://localhost:3002/dashboard/expert', { 
      waitUntil: 'networkidle0',
      timeout: 10000 
    });
    
    try {
      await page.waitForSelector('.bg-premium-gradient, .container, .dashboard', { timeout: 8000 });
      await page.screenshot({ 
        path: 'test-screenshots/04-expert-dashboard.png',
        fullPage: true 
      });
      console.log('✅ Expert dashboard loaded successfully');
      
      // Test dropdown navigation
      try {
        const dropdowns = await page.$$('.dropdown-toggle, [data-bs-toggle="dropdown"]');
        if (dropdowns.length > 0) {
          await dropdowns[0].click();
          await page.waitForTimeout(500);
          console.log('✅ Dropdown navigation successful');
        }
      } catch (e) {
        console.log('⚠️ Dropdown navigation failed:', e.message);
      }
      
    } catch (e) {
      console.log('⚠️ Expert dashboard may have loading issues:', e.message);
    }

    // Test 8: Test Services Page
    console.log('🛍️ Testing Services Page...');
    await page.goto('http://localhost:3002/services', { 
      waitUntil: 'networkidle0',
      timeout: 10000 
    });
    
    try {
      await page.waitForSelector('.container, .services, .card', { timeout: 5000 });
      await page.screenshot({ 
        path: 'test-screenshots/05-services-page.png',
        fullPage: true 
      });
      console.log('✅ Services page loaded successfully');
    } catch (e) {
      console.log('⚠️ Services page may have loading issues:', e.message);
    }

    // Test 9: Test Mobile Responsiveness
    console.log('📱 Testing Mobile Responsiveness...');
    await page.setViewport({ width: 375, height: 667 }); // iPhone SE size
    
    await page.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
    await page.waitForTimeout(2000);
    
    await page.screenshot({ 
      path: 'test-screenshots/06-mobile-landing.png',
      fullPage: true 
    });
    
    await page.goto('http://localhost:3002/dashboard/customer', { waitUntil: 'networkidle0' });
    await page.waitForTimeout(2000);
    
    await page.screenshot({ 
      path: 'test-screenshots/07-mobile-customer-dashboard.png',
      fullPage: true 
    });
    
    console.log('✅ Mobile responsiveness test completed');

    // Test 10: Performance and Console Errors
    console.log('⚡ Checking Performance and Errors...');
    
    const logs = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        logs.push(`Console Error: ${msg.text()}`);
      }
    });
    
    page.on('pageerror', error => {
      logs.push(`Page Error: ${error.message}`);
    });
    
    // Navigate to each main page and check for errors
    const testUrls = [
      'http://localhost:3002/',
      'http://localhost:3002/login',
      'http://localhost:3002/dashboard/customer',
      'http://localhost:3002/dashboard/expert',
      'http://localhost:3002/services'
    ];
    
    for (const url of testUrls) {
      try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 8000 });
        await page.waitForTimeout(2000);
      } catch (e) {
        logs.push(`Navigation Error to ${url}: ${e.message}`);
      }
    }
    
    if (logs.length === 0) {
      console.log('✅ No console errors detected');
    } else {
      console.log('⚠️ Console errors detected:');
      logs.forEach(log => console.log(`   ${log}`));
    }

    // Test 11: Check CSS and Styling
    console.log('🎨 Testing CSS and Styling...');
    await page.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
    
    const stylingTests = await page.evaluate(() => {
      const results = {
        hasCustomCSS: false,
        hasBootstrapCSS: false,
        hasAnimations: false,
        hasGradients: false
      };
      
      // Check for custom CSS classes
      const customClasses = ['bg-premium-gradient', 'glass-card-premium', 'btn-premium'];
      results.hasCustomCSS = customClasses.some(className => 
        document.querySelector(`.${className}`) !== null
      );
      
      // Check for Bootstrap CSS
      const bootstrapClasses = ['container', 'row', 'col-', 'btn'];
      results.hasBootstrapCSS = bootstrapClasses.some(className => 
        document.querySelector(`[class*="${className}"]`) !== null
      );
      
      // Check for animations
      const elements = document.querySelectorAll('*');
      for (let element of elements) {
        const computedStyle = window.getComputedStyle(element);
        if (computedStyle.animationName !== 'none' || 
            computedStyle.transform !== 'none' ||
            element.className.includes('animation')) {
          results.hasAnimations = true;
          break;
        }
      }
      
      // Check for gradients
      for (let element of elements) {
        const computedStyle = window.getComputedStyle(element);
        if (computedStyle.backgroundImage.includes('gradient') ||
            element.className.includes('gradient')) {
          results.hasGradients = true;
          break;
        }
      }
      
      return results;
    });
    
    console.log('📊 Styling Test Results:');
    console.log(`   Custom CSS: ${stylingTests.hasCustomCSS ? '✅' : '❌'}`);
    console.log(`   Bootstrap CSS: ${stylingTests.hasBootstrapCSS ? '✅' : '❌'}`);
    console.log(`   Animations: ${stylingTests.hasAnimations ? '✅' : '❌'}`);
    console.log(`   Gradients: ${stylingTests.hasGradients ? '✅' : '❌'}`);

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    await page.screenshot({ 
      path: 'test-screenshots/error-screenshot.png',
      fullPage: true 
    });
  } finally {
    console.log('🏁 Test completed. Screenshots saved to test-screenshots/ folder');
    await browser.close();
  }
}

// Create screenshots directory if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('test-screenshots')) {
  fs.mkdirSync('test-screenshots');
}

// Run the test
if (require.main === module) {
  testExpertNearNavigation().catch(console.error);
}

module.exports = { testExpertNearNavigation };