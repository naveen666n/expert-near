/**
 * Test Setup for Expert Near Backend
 */

// Global test timeout
jest.setTimeout(10000);

// Mock environment variables for tests
process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.CORS_ORIGIN = 'http://localhost:3004';

// Setup global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidToken(): R;
      toHaveValidUserStructure(): R;
    }
  }
}

// Custom Jest matchers
expect.extend({
  toBeValidToken(received) {
    const isValid = typeof received === 'string' && received.length > 10;
    if (isValid) {
      return {
        message: () => `Expected ${received} not to be a valid token`,
        pass: true,
      };
    } else {
      return {
        message: () => `Expected ${received} to be a valid token`,
        pass: false,
      };
    }
  },
  
  toHaveValidUserStructure(received) {
    const hasRequiredFields = received && 
      typeof received === 'object' &&
      typeof received.id === 'string' &&
      typeof received.email === 'string' &&
      ['customer', 'expert', 'admin'].includes(received.role);
    
    if (hasRequiredFields) {
      return {
        message: () => `Expected ${JSON.stringify(received)} not to have valid user structure`,
        pass: true,
      };
    } else {
      return {
        message: () => `Expected ${JSON.stringify(received)} to have valid user structure`,
        pass: false,
      };
    }
  },
});

export {};