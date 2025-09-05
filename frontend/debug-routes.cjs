const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  try {
    console.log('🔍 Testing Expert Registration Route...');
    await page.goto('http://localhost:3004/register/expert', { waitUntil: 'networkidle0' });
    
    const content = await page.$eval('body', el => el.innerText);
    console.log('\n📄 Page Content (first 500 chars):');
    console.log(content.substring(0, 500));
    
    console.log('\n🔍 Content Analysis:');
    console.log('Contains "Expert":', content.includes('Expert'));
    console.log('Contains "Registration":', content.includes('Registration'));
    console.log('Contains "Register":', content.includes('Register'));
    
    console.log('\n🔍 Testing Customer Registration Route...');
    await page.goto('http://localhost:3004/register/customer', { waitUntil: 'networkidle0' });
    
    const customerContent = await page.$eval('body', el => el.innerText);
    console.log('\n📄 Customer Page Content (first 300 chars):');
    console.log(customerContent.substring(0, 300));
    
    console.log('\n🔍 Customer Content Analysis:');
    console.log('Contains "Customer":', customerContent.includes('Customer'));
    console.log('Contains "Registration":', customerContent.includes('Registration'));
    console.log('Contains "Register":', customerContent.includes('Register'));
    
    console.log('\n🔍 Testing Admin Route...');
    await page.goto('http://localhost:3004/admin', { waitUntil: 'networkidle0' });
    
    const adminContent = await page.$eval('body', el => el.innerText);
    console.log('\n📄 Admin Page Content (first 300 chars):');
    console.log(adminContent.substring(0, 300));
    
    console.log('\n🔍 Admin Content Analysis:');
    console.log('Contains "Admin":', adminContent.includes('Admin'));
    console.log('Contains "Login":', adminContent.includes('Login'));
    console.log('Contains "Authentication":', adminContent.includes('Authentication'));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await browser.close();
  }
})();