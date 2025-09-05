const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  try {
    console.log('🔍 Checking CSS and alignment issues...');
    
    // Login page
    console.log('\n📸 Testing Login Page...');
    await page.goto('http://localhost:3004/login', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: 'login-screenshot.png', fullPage: true });
    console.log('Login screenshot saved to login-screenshot.png');
    
    // Customer registration
    console.log('\n📸 Testing Customer Registration...');
    await page.goto('http://localhost:3004/register/customer', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: 'customer-reg-screenshot.png', fullPage: true });
    console.log('Customer registration screenshot saved');
    
    // Expert registration
    console.log('\n📸 Testing Expert Registration...');
    await page.goto('http://localhost:3004/register/expert', { waitUntil: 'networkidle0' });
    await page.screenshot({ path: 'expert-reg-screenshot.png', fullPage: true });
    console.log('Expert registration screenshot saved');
    
    console.log('\n✅ Screenshots taken for visual inspection');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await browser.close();
  }
})();