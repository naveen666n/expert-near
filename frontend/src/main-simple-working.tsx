import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import SimpleApp from './SimpleApp.tsx'

console.log('main-simple.tsx is loading...');
console.log('React:', typeof React);
console.log('createRoot:', typeof createRoot);

const rootElement = document.getElementById('root');
console.log('Root element:', rootElement);

if (rootElement) {
  try {
    const root = createRoot(rootElement);
    console.log('Root created, rendering SimpleApp...');
    root.render(
      <StrictMode>
        <SimpleApp />
      </StrictMode>
    );
    console.log('SimpleApp rendered successfully!');
  } catch (error) {
    console.error('Error rendering SimpleApp:', error);
  }
} else {
  console.error('Root element not found!');
}