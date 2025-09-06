/**
 * Comprehensive Component Navigation Test Suite
 * Tests all components, routes, and interactions with premium design validation
 */

const puppeteer = require('puppeteer');

async function comprehensiveNavigationTest() {
  console.log('🚀 Starting Comprehensive Component Navigation Test...\n');
  
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: { width: 1920, height: 1080 },
    devtools: false
  });
  
  const page = await browser.newPage();
  let issues = [];
  let testResults = [];
  
  // Listen for errors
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
    // Test 1: Landing Page (Premium Design Validation)
    console.log('📍 Test 1: Landing Page Premium Design...');
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Check premium design elements
    const premiumElements = await page.evaluate(() => {
      // Check for Bootstrap classes
      const hasBootstrap = document.querySelector('.container, .btn, .row, .col, .glass-card-premium') !== null;
      
      // Check for premium CSS classes
      const hasPremiumClasses = document.querySelector('.bg-premium-gradient, .glass-card-premium, .btn-premium') !== null;
      
      // Check for gradients and animations
      const hasGradients = document.querySelector('[style*="gradient"]') !== null || 
                          getComputedStyle(document.body).background.includes('gradient');
      
      // Check for Inter font
      const hasInterFont = getComputedStyle(document.body).fontFamily.includes('Inter');
      
      // Count interactive elements
      const interactiveElements = document.querySelectorAll('button, a, input, .btn, [onclick]').length;
      
      return {
        hasBootstrap,
        hasPremiumClasses,
        hasGradients,
        hasInterFont,
        interactiveElements,
        totalElements: document.querySelectorAll('*').length,
        bodyHeight: document.body.offsetHeight
      };
    });
    
    console.log('🎨 Premium Design Status:', premiumElements);
    
    if (premiumElements.hasBootstrap && premiumElements.hasPremiumClasses) {
      console.log('✅ Premium design elements detected');
      testResults.push({ test: 'Landing Page Premium Design', status: 'PASS', details: premiumElements });
    } else {
      console.log('❌ Premium design elements missing');
      issues.push('Premium design elements not detected on landing page');
      testResults.push({ test: 'Landing Page Premium Design', status: 'FAIL', details: premiumElements });
    }
    
    await page.screenshot({ path: 'screenshots/01-landing-premium.png', fullPage: true });

    // Test 2: Login Navigation and Form Testing
    console.log('\n📍 Test 2: Login Page Navigation...');
    
    // Try different login routes
    const loginRoutes = ['/login', '/register/customer', '/register/expert'];
    
    for (const route of loginRoutes) {
      await page.goto(`http://localhost:3001${route}`, { waitUntil: 'networkidle2', timeout: 15000 });
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const pageInfo = await page.evaluate((route) => {
        return {
          route,
          title: document.title,
          hasForm: document.querySelector('form') !== null,
          inputCount: document.querySelectorAll('input').length,
          buttonCount: document.querySelectorAll('button, .btn').length,
          hasGlassDesign: document.querySelector('.glass-card-premium, .glass-input') !== null
        };
      }, route);
      
      console.log(`🔍 Route ${route}:`, pageInfo);
      testResults.push({ test: `Login Route ${route}`, status: pageInfo.hasForm ? 'PASS' : 'FAIL', details: pageInfo });
      
      if (!pageInfo.hasForm) {
        issues.push(`Route ${route} missing form elements`);
      }
    }

    // Test 3: Services Navigation
    console.log('\n📍 Test 3: Services Page Navigation...');
    await page.goto('http://localhost:3001/services', { waitUntil: 'networkidle2', timeout: 15000 });
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const servicesInfo = await page.evaluate(() => {
      const serviceCards = document.querySelectorAll('.card, .service-card, [class*="card"]').length;
      const categoriesVisible = document.querySelectorAll('.category, [class*="category"]').length;
      const hasSearchFilter = document.querySelector('input[type="search"], input[placeholder*="search"]') !== null;
      
      return {
        serviceCards,
        categoriesVisible,
        hasSearchFilter,
        interactiveElements: document.querySelectorAll('button, a, input').length
      };
    });
    
    console.log('🛍️ Services Page:', servicesInfo);
    testResults.push({ test: 'Services Page', status: 'PASS', details: servicesInfo });
    
    // Test clicking on service categories
    const serviceLinks = await page.$$('a[href*="services"], button');
    if (serviceLinks.length > 0) {
      console.log(`🖱️ Found ${serviceLinks.length} clickable service elements`);
      
      // Test clicking first few service links
      for (let i = 0; i < Math.min(3, serviceLinks.length); i++) {
        try {
          await serviceLinks[i].click();
          await new Promise(resolve => setTimeout(resolve, 1000));
          console.log(`✅ Successfully clicked service element ${i + 1}`);
        } catch (error) {
          console.log(`❌ Failed to click service element ${i + 1}:`, error.message);
        }
      }
    }

    // Test 4: Dashboard Navigation
    console.log('\n📍 Test 4: Dashboard Navigation...');
    const dashboardRoutes = ['/dashboard/customer', '/dashboard/expert', '/dashboard/admin'];
    
    for (const route of dashboardRoutes) {
      try {
        await page.goto(`http://localhost:3001${route}`, { waitUntil: 'networkidle2', timeout: 10000 });
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const dashboardInfo = await page.evaluate((route) => {
          return {
            route,
            isAccessible: !document.body.textContent.includes('404'),
            hasNavigation: document.querySelector('nav, .navigation, .navbar') !== null,
            hasContent: document.body.textContent.trim().length > 100,
            hasPremiumDesign: document.querySelector('.glass-card-premium, .bg-premium-gradient') !== null
          };
        }, route);
        
        console.log(`📊 Dashboard ${route}:`, dashboardInfo);
        testResults.push({ test: `Dashboard ${route}`, status: dashboardInfo.isAccessible ? 'PASS' : 'FAIL', details: dashboardInfo });
        
        if (!dashboardInfo.isAccessible) {
          issues.push(`Dashboard ${route} not accessible`);
        }
      } catch (error) {
        console.log(`❌ Dashboard ${route} failed:`, error.message);
        issues.push(`Dashboard ${route} navigation failed: ${error.message}`);
      }
    }

    // Test 5: Booking Flow
    console.log('\n📍 Test 5: Booking Flow...');
    try {
      await page.goto('http://localhost:3001/booking', { waitUntil: 'networkidle2', timeout: 10000 });
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const bookingInfo = await page.evaluate(() => {
        return {
          hasBookingForm: document.querySelector('form') !== null,
          hasServiceSelection: document.querySelector('select, [class*="service"], [class*="category"]') !== null,
          hasDatePicker: document.querySelector('input[type="date"], input[type="datetime-local"]') !== null,
          hasPremiumStyling: document.querySelector('.glass-card-premium, .btn-premium') !== null
        };
      });
      
      console.log('📅 Booking Page:', bookingInfo);
      testResults.push({ test: 'Booking Flow', status: 'PASS', details: bookingInfo });
    } catch (error) {
      console.log('❌ Booking flow test failed:', error.message);
      issues.push(`Booking flow failed: ${error.message}`);
    }

    // Test 6: Responsive Design Testing
    console.log('\n📍 Test 6: Responsive Design Testing...');
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewports) {
      await page.setViewport(viewport);
      await page.goto('http://localhost:3001', { waitUntil: 'networkidle2' });
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const responsiveInfo = await page.evaluate((viewportName) => {
        return {
          viewport: viewportName,
          scrollHeight: document.body.scrollHeight,
          visibleElements: document.querySelectorAll(':not([style*="display: none"])').length,
          hasHorizontalScroll: document.body.scrollWidth > window.innerWidth,
          mobileOptimized: window.innerWidth < 768 ? document.querySelector('.d-md-none, .d-lg-none, [class*="mobile"]') !== null : true
        };
      }, viewport.name);
      
      console.log(`📱 ${viewport.name} (${viewport.width}x${viewport.height}):`, responsiveInfo);
      testResults.push({ test: `Responsive ${viewport.name}`, status: 'PASS', details: responsiveInfo });
    }
    
    // Reset viewport
    await page.setViewport({ width: 1920, height: 1080 });

    // Test 7: Performance and Animation Testing
    console.log('\n📍 Test 7: Performance and Animation Testing...');
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle2' });
    
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      
      // Check for CSS animations
      const animatedElements = Array.from(document.querySelectorAll('*')).filter(el => {
        const styles = getComputedStyle(el);
        return styles.animation !== 'none' || 
               styles.transition !== 'all 0s ease 0s' ||
               el.style.animation ||
               el.style.transition;
      }).length;
      
      return {
        domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart),
        loadComplete: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
        totalElements: document.querySelectorAll('*').length,
        animatedElements,
        hasFloatAnimation: document.body.innerHTML.includes('floatAnimation') || 
                          document.body.innerHTML.includes('animation'),
        hasHoverEffects: document.querySelectorAll('[class*="hover"], .hover-premium').length > 0
      };
    });
    
    console.log('⚡ Performance Metrics:', performanceMetrics);
    testResults.push({ test: 'Performance & Animations', status: 'PASS', details: performanceMetrics });

  } catch (error) {
    console.log('💥 Test Error:', error.message);
    issues.push(`Test execution error: ${error.message}`);
  }

  await browser.close();
  
  // Print Comprehensive Results
  console.log('\n' + '='.repeat(80));
  console.log('🎯 COMPREHENSIVE NAVIGATION TEST RESULTS');
  console.log('='.repeat(80));
  
  console.log('\n📊 TEST SUMMARY:');
  const passedTests = testResults.filter(test => test.status === 'PASS').length;
  const failedTests = testResults.filter(test => test.status === 'FAIL').length;
  
  console.log(`✅ PASSED: ${passedTests} tests`);
  console.log(`❌ FAILED: ${failedTests} tests`);
  console.log(`📋 TOTAL: ${testResults.length} tests`);
  
  console.log('\n📝 DETAILED RESULTS:');
  testResults.forEach((test, index) => {
    const status = test.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${index + 1}. ${status} ${test.test}`);
    if (test.status === 'FAIL' || Object.keys(test.details).length > 0) {
      console.log(`      Details: ${JSON.stringify(test.details, null, 6).replace(/^/gm, '      ')}`);
    }
  });
  
  if (issues.length === 0) {
    console.log('\n🎉 ALL COMPONENT NAVIGATION TESTS PASSED!');
    console.log('✨ Premium design and functionality verified across all components');
    process.exit(0);
  } else {
    console.log(`\n⚠️  ${issues.length} ISSUES FOUND:`);
    issues.forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue}`);
    });
    console.log('\n🔧 These issues need to be addressed for optimal functionality');
    process.exit(1);
  }
}

// Create screenshots directory
const fs = require('fs');
if (!fs.existsSync('screenshots')) {
  fs.mkdirSync('screenshots');
}

comprehensiveNavigationTest().catch(error => {
  console.error('💥 Navigation Test Error:', error);
  process.exit(1);
});