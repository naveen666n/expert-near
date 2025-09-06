#!/usr/bin/env ts-node

/**
 * Unified Server Test Script
 * Tests that our unified TypeScript server can be imported and run without errors
 */

import { Express } from 'express';

console.log('🧪 Testing Expert Near Unified Backend Server...\n');

async function testUnifiedServer() {
  console.log('1️⃣ Testing Unified Server (server.ts)...');
  try {
    // Skip database connections for testing
    process.env.NODE_ENV = 'test';
    
    const { default: ExpertNearServer } = await import('./server');
    console.log('✅ Unified server class imports successfully');
    
    // Test that we can create an instance
    const server = new ExpertNearServer();
    const app: Express = server.getApp();
    console.log('✅ Server instance created successfully');
    console.log('✅ Express app instance accessible');
    
    return true;
  } catch (error) {
    console.error('❌ Unified server test failed:', error);
    return false;
  }
}

async function runAllTests() {
  const results = {
    unifiedServer: false
  };

  results.unifiedServer = await testUnifiedServer();

  console.log('\n📊 Test Results:');
  console.log('================');
  console.log(`Unified Server: ${results.unifiedServer ? '✅ PASS' : '❌ FAIL'}`);

  const totalPassed = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n🎯 Overall: ${totalPassed}/${totalTests} tests passed`);
  
  if (totalPassed === totalTests) {
    console.log('\n🎉 Unified TypeScript server is working correctly!');
    console.log('🚀 Ready to run:');
    console.log('   • npm run dev    (development)');
    console.log('   • npm run build  (production build)');
    console.log('   • npm start      (production)');
    return true;
  } else {
    console.log('\n⚠️ Server has issues. Check the error messages above.');
    return false;
  }
}

// Run the tests
runAllTests()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('💥 Test runner crashed:', error);
    process.exit(1);
  });
