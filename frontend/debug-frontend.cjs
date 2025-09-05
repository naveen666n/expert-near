#!/usr/bin/env node

/**
 * Simple Frontend Debug Tool
 * Captures browser console errors to diagnose React rendering issues
 */

const puppeteer = require('puppeteer');

async function debugFrontend() {
    console.log('🔍 Starting Frontend Debug Session...\n');
    
    let browser;
    try {
        browser = await puppeteer.launch({ 
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        
        // Capture all console messages
        const consoleMessages = [];
        page.on('console', msg => {
            consoleMessages.push({
                type: msg.type(),
                text: msg.text(),
                location: msg.location()
            });
        });
        
        // Capture errors
        const errors = [];
        page.on('pageerror', error => {
            errors.push(error.message);
        });
        
        // Capture failed requests
        const failedRequests = [];
        page.on('requestfailed', request => {
            failedRequests.push({
                url: request.url(),
                failure: request.failure()
            });
        });
        
        console.log('📡 Loading page: http://localhost:3002');
        await page.goto('http://localhost:3002', { 
            waitUntil: 'networkidle0', 
            timeout: 30000 
        });
        
        // Wait a bit more for React to potentially render
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Get page content
        const pageText = await page.$eval('body', el => el.innerText).catch(() => '');
        const htmlContent = await page.content();
        
        // Check what's in the root element
        const rootContent = await page.$eval('#root', el => {
            return {
                innerHTML: el.innerHTML,
                children: el.children.length,
                textContent: el.textContent
            };
        }).catch(() => ({ innerHTML: 'ROOT_NOT_FOUND', children: 0, textContent: '' }));
        
        console.log('\n📊 DEBUG RESULTS');
        console.log('=' .repeat(50));
        
        console.log('\n🎯 PAGE CONTENT ANALYSIS:');
        console.log(`Page Text Length: ${pageText.length} characters`);
        console.log(`Page Contains "Expert Near": ${pageText.includes('Expert Near')}`);
        console.log(`Page Contains React Elements: ${htmlContent.includes('react')}`);
        
        console.log('\n🔍 ROOT ELEMENT ANALYSIS:');
        console.log(`Root innerHTML: ${rootContent.innerHTML.substring(0, 200)}${rootContent.innerHTML.length > 200 ? '...' : ''}`);
        console.log(`Root Children Count: ${rootContent.children}`);
        console.log(`Root Text Content: ${rootContent.textContent.substring(0, 100)}${rootContent.textContent.length > 100 ? '...' : ''}`);
        
        console.log('\n❌ CONSOLE ERRORS:');
        if (errors.length === 0) {
            console.log('   ✅ No JavaScript errors found');
        } else {
            errors.forEach((error, i) => {
                console.log(`   ${i + 1}. ${error}`);
            });
        }
        
        console.log('\n📋 CONSOLE MESSAGES:');
        if (consoleMessages.length === 0) {
            console.log('   📭 No console messages');
        } else {
            consoleMessages.forEach((msg, i) => {
                console.log(`   ${i + 1}. [${msg.type.toUpperCase()}] ${msg.text}`);
            });
        }
        
        console.log('\n🚫 FAILED REQUESTS:');
        if (failedRequests.length === 0) {
            console.log('   ✅ All requests succeeded');
        } else {
            failedRequests.forEach((req, i) => {
                console.log(`   ${i + 1}. ${req.url} - ${req.failure?.errorText || 'Unknown error'}`);
            });
        }
        
        // Try to execute JavaScript to see if React is available
        const jsTest = await page.evaluate(() => {
            return {
                hasReact: typeof window.React !== 'undefined',
                hasRoot: !!document.getElementById('root'),
                rootChildren: document.getElementById('root')?.children.length || 0,
                windowError: window.onerror ? 'Error handler present' : 'No error handler',
                reactDevTools: typeof window.__REACT_DEVTOOLS_GLOBAL_HOOK__ !== 'undefined'
            };
        });
        
        console.log('\n⚛️  REACT STATUS:');
        console.log(`   React Available: ${jsTest.hasReact}`);
        console.log(`   Root Element Exists: ${jsTest.hasRoot}`);
        console.log(`   Root Has Children: ${jsTest.rootChildren}`);
        console.log(`   React DevTools: ${jsTest.reactDevTools}`);
        
        // Check if main script is loading
        const mainScript = await page.$('script[src*="/src/main.tsx"]');
        console.log(`   Main Script Present: ${!!mainScript}`);
        
        console.log('\n🎯 DIAGNOSIS:');
        if (pageText.includes('Expert Near')) {
            console.log('   ✅ React is rendering correctly');
        } else if (rootContent.children > 0) {
            console.log('   ⚠️  React is rendering but content may be incorrect');
        } else if (errors.length > 0) {
            console.log('   ❌ JavaScript errors are preventing React from rendering');
        } else if (failedRequests.length > 0) {
            console.log('   ❌ Network requests are failing, preventing React from loading');
        } else {
            console.log('   ❓ React app structure looks correct but content is not rendering');
            console.log('       This might be a timing issue or component error');
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

debugFrontend();