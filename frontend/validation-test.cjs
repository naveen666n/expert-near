/**
 * Validation Test Suite - Check CSS and Component Rendering
 */

const puppeteer = require('puppeteer');

async function validateApplication() {
  console.log('🔍 Starting Application Validation Test...\n');
  
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: { width: 1920, height: 1080 },
    devtools: false
  });
  
  const page = await browser.newPage();
  let issues = [];
  
  // Listen for JavaScript errors
  page.on('pageerror', error => {
    console.log('❌ Page Error:', error.toString());
    issues.push(`Page Error: ${error.toString()}`);
  });

  page.on('console', msg => {
    const type = msg.type();
    if (type === 'error') {
      console.log('❌ Console Error:', msg.text());
      issues.push(`Console Error: ${msg.text()}`);
    }
  });

  page.on('requestfailed', request => {
    console.log('🌐 Failed Request:', request.url());
    issues.push(`Failed Request: ${request.url()}`);
  });

  try {
    // Test 1: Landing Page Rendering
    console.log('📍 Testing Landing Page...');
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Check if page has content
    const bodyText = await page.evaluate(() => document.body.textContent);
    if (!bodyText || bodyText.trim().length < 100) {
      issues.push('Landing page appears to have no content or minimal content');
      console.log('❌ Landing page content issue detected');
    } else {
      console.log('✅ Landing page loaded with content');
    }
    
    // Check for CSS styling
    const hasStyles = await page.evaluate(() => {
      const body = document.body;
      const computedStyle = window.getComputedStyle(body);
      return {
        hasBackgroundColor: computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)',
        hasFontFamily: computedStyle.fontFamily !== '',
        bodyHeight: body.offsetHeight,
        bodyWidth: body.offsetWidth
      };
    });
    
    console.log('📊 CSS Status:', hasStyles);
    
    if (hasStyles.bodyHeight < 100 || hasStyles.bodyWidth < 100) {
      issues.push('Page appears to have layout issues - very small dimensions');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'screenshots/01-landing-validation.png', fullPage: true });
    console.log('📸 Screenshot saved: 01-landing-validation.png');

    // Test 2: Services Page
    console.log('\n📍 Testing Services Page...');
    await page.goto('http://localhost:3001/services', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const servicesContent = await page.evaluate(() => document.body.textContent);
    if (!servicesContent || servicesContent.trim().length < 50) {
      issues.push('Services page appears to have no content');
      console.log('❌ Services page content issue');
    } else {
      console.log('✅ Services page loaded with content');
    }
    
    await page.screenshot({ path: 'screenshots/02-services-validation.png', fullPage: true });
    console.log('📸 Screenshot saved: 02-services-validation.png');

    // Test 3: Login Page
    console.log('\n📍 Testing Login Page...');
    await page.goto('http://localhost:3001/login', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check for various form elements used in CustomerAuth component
    const loginForms = await page.$$('form, input[type="tel"], input[type="text"], input[type="email"], input[type="password"], input, button[type="submit"]');
    if (loginForms.length === 0) {
      issues.push('Login page appears to have no login form elements');
      console.log('❌ Login page form issue');
    } else {
      console.log(`✅ Login page has ${loginForms.length} form elements`);
    }
    
    await page.screenshot({ path: 'screenshots/03-login-validation.png', fullPage: true });

    // Test 4: Admin Page
    console.log('\n📍 Testing Admin Page...');
    await page.goto('http://localhost:3001/admin', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const adminContent = await page.evaluate(() => document.body.textContent);
    if (!adminContent || adminContent.includes('404') || adminContent.includes('Not Found')) {
      issues.push('Admin page not accessible or showing error');
      console.log('⚠️  Admin page accessibility issue');
    } else {
      console.log('✅ Admin page accessible');
    }
    
    await page.screenshot({ path: 'screenshots/04-admin-validation.png', fullPage: true });

    // Test 5: CSS Framework Test
    console.log('\n📍 Testing CSS Framework...');
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle2' });
    
    const cssFrameworkStatus = await page.evaluate(() => {
      // Check for Bootstrap classes
      const hasBootstrap = document.querySelector('.container, .btn, .row, .col') !== null;
      
      // Check for custom CSS variables
      const styles = getComputedStyle(document.documentElement);
      const hasPrimaryColor = styles.getPropertyValue('--bs-primary').trim() !== '';
      
      // Check for loaded fonts
      const bodyFont = getComputedStyle(document.body).fontFamily;
      const hasCustomFont = bodyFont.includes('Inter') || bodyFont.includes('Space Grotesk');
      
      return {
        hasBootstrap,
        hasPrimaryColor,
        hasCustomFont,
        bodyFont,
        documentTitle: document.title
      };
    });
    
    console.log('🎨 CSS Framework Status:', cssFrameworkStatus);
    
    if (!cssFrameworkStatus.hasBootstrap && !cssFrameworkStatus.hasPrimaryColor) {
      issues.push('CSS framework appears to not be loading properly');
    }

    // Test 6: Interactive Elements
    console.log('\n📍 Testing Interactive Elements...');
    const clickableElements = await page.$$('button, a, .btn, [onclick]');
    console.log(`🖱️  Found ${clickableElements.length} clickable elements`);
    
    if (clickableElements.length === 0) {
      issues.push('No interactive elements found on the page');
    }

    // Test 7: API Connectivity
    console.log('\n📍 Testing API Connectivity...');
    const apiTest = await page.evaluate(async () => {
      try {
        const response = await fetch('http://localhost:5001/health');
        const data = await response.json();
        return { success: true, status: response.status, data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });
    
    if (apiTest.success) {
      console.log('✅ API connectivity working');
    } else {
      issues.push(`API connectivity issue: ${apiTest.error}`);
      console.log('❌ API connectivity failed');
    }

    // Test 8: Performance Check
    console.log('\n📍 Performance Check...');
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart),
        loadComplete: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
        totalElements: document.querySelectorAll('*').length
      };
    });
    
    console.log('⚡ Performance Metrics:', performanceMetrics);
    
    if (performanceMetrics.totalElements < 10) {
      issues.push('Very few DOM elements detected - possible rendering issue');
    }

  } catch (error) {
    console.log('💥 Test Error:', error.message);
    issues.push(`Test execution error: ${error.message}`);
  }

  await browser.close();
  
  // Print Results
  console.log('\n' + '='.repeat(60));
  console.log('🎯 APPLICATION VALIDATION RESULTS');
  console.log('='.repeat(60));
  
  if (issues.length === 0) {
    console.log('✅ ALL TESTS PASSED - APPLICATION IS WORKING CORRECTLY!');
    console.log('🎉 No CSS or rendering issues detected');
    process.exit(0);
  } else {
    console.log(`❌ ${issues.length} ISSUES FOUND:`);
    issues.forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue}`);
    });
    console.log('\n⚠️  These issues need to be addressed');
    process.exit(1);
  }
}

// Create screenshots directory
const fs = require('fs');
if (!fs.existsSync('screenshots')) {
  fs.mkdirSync('screenshots');
}

validateApplication().catch(error => {
  console.error('💥 Validation Error:', error);
  process.exit(1);
});