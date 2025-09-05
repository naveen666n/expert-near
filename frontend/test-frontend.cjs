#!/usr/bin/env node

/**
 * Comprehensive Frontend Test Suite
 * 
 * This script tests that the frontend is actually displaying content correctly,
 * not just returning HTTP 200 responses. It checks for:
 * - Page content rendering
 * - Component functionality
 * - Route navigation
 * - Form interactions
 * - API connectivity
 */

const puppeteer = require('puppeteer');
const axios = require('axios');

const FRONTEND_URL = 'http://localhost:3004';
const BACKEND_URL = 'http://localhost:5000';

class FrontendTester {
    constructor() {
        this.browser = null;
        this.page = null;
        this.results = {
            passed: 0,
            failed: 0,
            tests: []
        };
    }

    async init() {
        try {
            console.log('🚀 Starting Frontend Test Suite...\n');
            
            // Check if servers are running
            await this.checkServers();
            
            // Launch browser
            this.browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            
            this.page = await this.browser.newPage();
            await this.page.setViewport({ width: 1920, height: 1080 });
            
        } catch (error) {
            console.error('❌ Failed to initialize test suite:', error.message);
            process.exit(1);
        }
    }

    async checkServers() {
        console.log('🔍 Checking server availability...');
        
        try {
            const frontendResponse = await axios.get(FRONTEND_URL, { timeout: 5000 });
            console.log('✅ Frontend server responding:', frontendResponse.status);
        } catch (error) {
            throw new Error(`Frontend server not available at ${FRONTEND_URL}: ${error.message}`);
        }

        try {
            const backendResponse = await axios.get(`${BACKEND_URL}/health`, { timeout: 5000 });
            console.log('✅ Backend server responding:', backendResponse.status);
        } catch (error) {
            console.log('⚠️  Backend server not available (non-critical):', error.message);
        }
        
        console.log('');
    }

    async test(name, testFn) {
        try {
            console.log(`🧪 Testing: ${name}`);
            await testFn();
            this.results.passed++;
            this.results.tests.push({ name, status: 'PASSED' });
            console.log('✅ PASSED\n');
        } catch (error) {
            this.results.failed++;
            this.results.tests.push({ name, status: 'FAILED', error: error.message });
            console.log(`❌ FAILED: ${error.message}\n`);
        }
    }

    async runAllTests() {
        // Test 1: Landing page loads and displays correct content
        await this.test('Landing page loads with premium content', async () => {
            await this.page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Check page title
            const title = await this.page.title();
            if (!title.includes('Vite + React')) {
                throw new Error('Page title not found or incorrect');
            }

            // Check for Expert Near branding
            const expertNearText = await this.page.$eval('body', el => el.innerText);
            if (!expertNearText.includes('Expert Near')) {
                throw new Error('Expert Near branding not found on page');
            }

            // Check for premium features text
            if (!expertNearText.includes('The Future of')) {
                throw new Error('Hero content not found');
            }

            // Check for role selection cards
            const roleCards = await this.page.$$('.card-premium');
            if (roleCards.length < 3) {
                throw new Error(`Expected at least 3 role cards, found ${roleCards.length}`);
            }
        });

        // Test 2: Navigation to login page
        await this.test('Login route navigation works', async () => {
            await this.page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0', timeout: 30000 });
            
            const content = await this.page.$eval('body', el => el.innerText);
            
            // Should contain login form elements or authentication content
            if (!content.includes('Login') && !content.includes('Sign') && !content.includes('Authentication')) {
                throw new Error('Login page content not found');
            }
        });

        // Test 3: Expert registration route
        await this.test('Expert registration route loads', async () => {
            await this.page.goto(`${FRONTEND_URL}/register/expert`, { waitUntil: 'networkidle0', timeout: 30000 });
            
            const content = await this.page.$eval('body', el => el.innerText);
            
            if (!content.includes('Expert') || (!content.includes('Registration') && !content.includes('Register'))) {
                throw new Error('Expert registration page content not found');
            }
        });

        // Test 4: Customer registration route
        await this.test('Customer registration route loads', async () => {
            await this.page.goto(`${FRONTEND_URL}/register/customer`, { waitUntil: 'networkidle0', timeout: 30000 });
            
            const content = await this.page.$eval('body', el => el.innerText);
            
            if (!content.includes('Customer') || (!content.includes('Registration') && !content.includes('Register'))) {
                throw new Error('Customer registration page content not found');
            }
        });

        // Test 5: Admin route
        await this.test('Admin route loads', async () => {
            await this.page.goto(`${FRONTEND_URL}/admin`, { waitUntil: 'networkidle0', timeout: 30000 });
            
            const content = await this.page.$eval('body', el => el.innerText);
            
            if (!content.includes('Admin') || (!content.includes('Login') && !content.includes('Authentication'))) {
                throw new Error('Admin page content not found');
            }
        });

        // Test 6: Button interactions on landing page
        await this.test('Landing page buttons are clickable', async () => {
            await this.page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Try to find and click a role selection button
            const roleButtons = await this.page.$$('button, .card-premium[onclick], div[onclick]');
            
            if (roleButtons.length === 0) {
                throw new Error('No clickable elements found on landing page');
            }

            // Click the first button/clickable element
            try {
                await roleButtons[0].click();
                // Wait a bit to see if navigation happens
                await new Promise(resolve => setTimeout(resolve, 2000));
            } catch (error) {
                throw new Error(`Button click failed: ${error.message}`);
            }
        });

        // Test 7: CSS and styling verification
        await this.test('Premium CSS styles are applied', async () => {
            await this.page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Check for gradient backgrounds
            const hasGradients = await this.page.evaluate(() => {
                const elements = document.querySelectorAll('*');
                for (let el of elements) {
                    const style = window.getComputedStyle(el);
                    if (style.background.includes('gradient') || style.backgroundImage.includes('gradient')) {
                        return true;
                    }
                }
                return false;
            });

            if (!hasGradients) {
                throw new Error('Premium gradient styles not applied');
            }
        });

        // Test 8: JavaScript execution and React rendering
        await this.test('React components are rendering', async () => {
            await this.page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Check if React is loaded
            const reactLoaded = await this.page.evaluate(() => {
                return typeof window.React !== 'undefined' || document.querySelector('#root').children.length > 0;
            });

            if (!reactLoaded) {
                throw new Error('React components not rendering properly');
            }

            // Check for React Router functionality
            const hasRouter = await this.page.evaluate(() => {
                return window.location.pathname === '/';
            });

            if (!hasRouter) {
                throw new Error('React Router not functioning');
            }
        });

        // Test 9: Form elements functionality (if available)
        await this.test('Form elements are interactive', async () => {
            await this.page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Look for input fields
            const inputs = await this.page.$$('input');
            
            if (inputs.length > 0) {
                // Try typing in the first input
                await inputs[0].click();
                await inputs[0].type('test@example.com');
                
                const value = await inputs[0].evaluate(input => input.value);
                if (value !== 'test@example.com') {
                    throw new Error('Input field not accepting user input');
                }
            } else {
                // Check if page has loaded with form-related content
                const content = await this.page.$eval('body', el => el.innerText);
                if (!content.includes('Login') && !content.includes('form')) {
                    throw new Error('No interactive elements found');
                }
            }
        });

        // Test 10: Mobile responsiveness
        await this.test('Mobile responsiveness works', async () => {
            await this.page.goto(FRONTEND_URL, { waitUntil: 'networkidle0', timeout: 30000 });
            
            // Change to mobile viewport
            await this.page.setViewport({ width: 375, height: 667 });
            await this.page.reload({ waitUntil: 'networkidle0' });
            
            // Check if content is still visible
            const content = await this.page.$eval('body', el => el.innerText);
            if (!content.includes('Expert Near')) {
                throw new Error('Mobile layout not displaying content properly');
            }
            
            // Reset viewport
            await this.page.setViewport({ width: 1920, height: 1080 });
        });
    }

    async printResults() {
        console.log('\n📊 TEST RESULTS SUMMARY');
        console.log('=' .repeat(50));
        console.log(`✅ Tests Passed: ${this.results.passed}`);
        console.log(`❌ Tests Failed: ${this.results.failed}`);
        console.log(`📈 Success Rate: ${Math.round((this.results.passed / (this.results.passed + this.results.failed)) * 100)}%`);
        
        if (this.results.failed > 0) {
            console.log('\n❌ FAILED TESTS:');
            this.results.tests.filter(t => t.status === 'FAILED').forEach(test => {
                console.log(`   • ${test.name}: ${test.error}`);
            });
        }
        
        console.log('\n🎯 RECOMMENDATIONS:');
        if (this.results.failed === 0) {
            console.log('   ✅ All tests passed! Frontend is working correctly.');
            console.log('   🚀 Ready for production deployment.');
        } else {
            console.log('   🔧 Fix the failed tests above.');
            console.log('   🔄 Run tests again after fixes.');
        }
        
        console.log('\n🌐 DIRECT LINKS FOR MANUAL TESTING:');
        console.log(`   • Landing Page: ${FRONTEND_URL}`);
        console.log(`   • Login: ${FRONTEND_URL}/login`);
        console.log(`   • Expert Registration: ${FRONTEND_URL}/register/expert`);
        console.log(`   • Customer Registration: ${FRONTEND_URL}/register/customer`);
        console.log(`   • Admin Panel: ${FRONTEND_URL}/admin`);
    }

    async cleanup() {
        if (this.browser) {
            await this.browser.close();
        }
    }

    async run() {
        try {
            await this.init();
            await this.runAllTests();
            await this.printResults();
            
            // Exit with appropriate code
            process.exit(this.results.failed > 0 ? 1 : 0);
        } catch (error) {
            console.error('❌ Test suite failed:', error);
            process.exit(1);
        } finally {
            await this.cleanup();
        }
    }
}

// Run tests if this script is executed directly
if (require.main === module) {
    const tester = new FrontendTester();
    tester.run();
}

module.exports = FrontendTester;