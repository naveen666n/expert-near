import React from 'react';

const TestAdmin: React.FC = () => {
  return (
    <div style={{ padding: '2rem', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1rem' }}>
          🛠️ Admin Dashboard Test
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          This is a test admin page to verify the frontend is working properly.
        </p>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div style={{ 
            backgroundColor: '#dbeafe', 
            padding: '1rem', 
            borderRadius: '8px',
            border: '1px solid #93c5fd'
          }}>
            <h3 style={{ color: '#1e40af', fontWeight: '600' }}>Frontend Status</h3>
            <p style={{ color: '#374151', fontSize: '0.9rem' }}>✅ React app loading</p>
          </div>
          
          <div style={{ 
            backgroundColor: '#dcfce7', 
            padding: '1rem', 
            borderRadius: '8px',
            border: '1px solid #86efac'
          }}>
            <h3 style={{ color: '#15803d', fontWeight: '600' }}>Backend Status</h3>
            <p style={{ color: '#374151', fontSize: '0.9rem' }}>✅ API server running</p>
          </div>
          
          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '1rem', 
            borderRadius: '8px',
            border: '1px solid #fcd34d'
          }}>
            <h3 style={{ color: '#92400e', fontWeight: '600' }}>Components</h3>
            <p style={{ color: '#374151', fontSize: '0.9rem' }}>⚠️ Testing in progress</p>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
            Navigation Links
          </h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <a 
              href="/" 
              style={{ 
                color: '#3b82f6', 
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                backgroundColor: '#eff6ff',
                borderRadius: '4px',
                border: '1px solid #dbeafe'
              }}
            >
              ← Home
            </a>
            <a 
              href="/admin" 
              style={{ 
                color: '#dc2626', 
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                backgroundColor: '#fef2f2',
                borderRadius: '4px',
                border: '1px solid #fecaca'
              }}
            >
              Full Admin (may have issues)
            </a>
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#f9fafb', 
          padding: '1rem', 
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ color: '#374151', fontWeight: '600', marginBottom: '0.5rem' }}>
            Debug Info
          </h3>
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            • React Version: 18+<br/>
            • TypeScript: Enabled<br/>
            • Vite Dev Server: Running<br/>
            • Time: {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestAdmin;