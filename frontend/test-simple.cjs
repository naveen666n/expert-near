const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  try {
    console.log('Testing if React is rendering at http://localhost:3004/');
    await page.goto('http://localhost:3004/', { waitUntil: 'networkidle2' });
    
    // Wait for React to potentially render
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Check page content
    const content = await page.evaluate(() => {
      return {
        title: document.title,
        bodyText: document.body?.textContent?.substring(0, 200) || 'No body text',
        hasReactRoot: !!document.getElementById('root'),
        rootContent: document.getElementById('root')?.textContent?.substring(0, 200) || 'No root content',
        hasH1orH2: document.querySelectorAll('h1, h2').length,
        scriptTags: document.querySelectorAll('script').length,
        consoleErrors: window.__console_errors__ || []
      };
    });
    
    console.log('\n=== Page Content Check ===');
    console.log('Title:', content.title);
    console.log('Body text (first 200 chars):', content.bodyText);
    console.log('Has React root:', content.hasReactRoot);
    console.log('Root content (first 200 chars):', content.rootContent);
    console.log('Number of H1/H2 elements:', content.hasH1orH2);
    console.log('Number of script tags:', content.scriptTags);
    
    // Check console for errors
    const logs = [];
    page.on('console', msg => logs.push(`${msg.type()}: ${msg.text()}`));
    page.on('pageerror', err => logs.push(`ERROR: ${err.message}`));
    
    if (logs.length > 0) {
      console.log('\n=== Console Messages ===');
      logs.forEach(log => console.log(log));
    }
    
    // Take a screenshot for visual verification
    await page.screenshot({ path: '/Users/naveennallanti/Desktop/claude-projects/expert-near/frontend/test-screenshot.png' });
    console.log('\nScreenshot saved to test-screenshot.png');
    
  } catch (error) {
    console.error('Error testing page:', error);
  } finally {
    await browser.close();
  }
})();