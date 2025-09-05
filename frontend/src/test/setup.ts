import '@testing-library/jest-dom';

// Mock environment variables
Object.defineProperty(window, 'location', {
  value: {
    href: 'http://localhost:3004',
    origin: 'http://localhost:3004',
  },
  writable: true,
});

// Mock localStorage
const localStorageMock = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock fetch globally for API calls - disabled for now
// global.fetch = () => Promise.resolve({} as Response);

// Setup global test helpers - disabled for now
// beforeEach(() => {
//   // Test setup code will go here when Vitest is properly configured
// });