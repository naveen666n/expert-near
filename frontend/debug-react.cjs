const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  // Capture console errors
  const consoleMessages = [];
  page.on('console', msg => {
    consoleMessages.push(`${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', err => {
    consoleMessages.push(`PAGE ERROR: ${err.message}`);
  });

  page.on('response', response => {
    if (!response.ok()) {
      consoleMessages.push(`NETWORK ERROR: ${response.url()} - ${response.status()}`);
    }
  });

  try {
    console.log('🔍 Debugging React rendering at http://localhost:3004/');
    await page.goto('http://localhost:3004/', { waitUntil: 'networkidle0' });
    
    // Wait longer for React to render
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Check if there are any errors
    if (consoleMessages.length > 0) {
      console.log('\n❌ Console Messages/Errors:');
      consoleMessages.forEach(msg => console.log('  ', msg));
    } else {
      console.log('\n✅ No console errors detected');
    }
    
    // Check page content in detail
    const content = await page.evaluate(() => {
      const root = document.getElementById('root');
      return {
        title: document.title,
        hasReactRoot: !!root,
        rootHTML: root?.innerHTML || 'No root HTML',
        rootText: root?.textContent || 'No root text',
        scriptTags: Array.from(document.querySelectorAll('script')).map(s => s.src || 'inline'),
        bodyChildren: document.body.children.length,
        hasBootstrap: !!window.bootstrap || !!document.querySelector('link[href*="bootstrap"]'),
        hasReact: !!window.React,
        hasReactDOM: !!window.ReactDOM
      };
    });
    
    console.log('\n📊 Page Analysis:');
    console.log('Title:', content.title);
    console.log('Has React root div:', content.hasReactRoot);
    console.log('Root content (first 300 chars):', content.rootHTML.substring(0, 300));
    console.log('Body children count:', content.bodyChildren);
    console.log('Script tags:', content.scriptTags.length);
    console.log('Has Bootstrap:', content.hasBootstrap);
    console.log('Has React global:', content.hasReact);
    console.log('Has ReactDOM global:', content.hasReactDOM);
    
    // Try to manually trigger React rendering
    const triggerResult = await page.evaluate(() => {
      // Check if main.tsx loaded
      const scripts = Array.from(document.querySelectorAll('script'));
      const mainScript = scripts.find(s => s.src && s.src.includes('main'));
      return {
        foundMainScript: !!mainScript,
        mainScriptSrc: mainScript?.src || 'not found',
        scriptCount: scripts.length
      };
    });
    
    console.log('\n🔧 Script Analysis:');
    console.log('Found main script:', triggerResult.foundMainScript);
    console.log('Main script src:', triggerResult.mainScriptSrc);
    console.log('Total scripts:', triggerResult.scriptCount);
    
    // Take screenshot
    await page.screenshot({ path: 'debug-screenshot.png', fullPage: true });
    console.log('\n📸 Full page screenshot saved to debug-screenshot.png');
    
  } catch (error) {
    console.error('❌ Error during debugging:', error.message);
  } finally {
    await browser.close();
  }
})();