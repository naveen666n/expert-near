import React from 'react';

const AdminNavigation: React.FC = () => {
  return (
    <div style={{ padding: '2rem', backgroundColor: '#f3f4f6', minHeight: '100vh' }}>
      <div style={{ 
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: 'white', 
        padding: '2rem', 
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
      }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          color: '#1f2937', 
          marginBottom: '1rem',
          textAlign: 'center'
        }}>
          🚀 Expert Near Admin Portal
        </h1>
        
        <p style={{ 
          color: '#6b7280', 
          marginBottom: '2rem', 
          textAlign: 'center',
          fontSize: '1.125rem'
        }}>
          Choose your admin interface version
        </p>
        
        <div style={{ 
          display: 'grid', 
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          
          {/* Working Simple Admin */}
          <div style={{ 
            backgroundColor: '#dcfce7', 
            padding: '1.5rem', 
            borderRadius: '8px',
            border: '2px solid #16a34a'
          }}>
            <h2 style={{ 
              color: '#15803d', 
              fontWeight: '600',
              fontSize: '1.25rem',
              marginBottom: '0.5rem'
            }}>
              ✅ Simple Admin Dashboard (Recommended)
            </h2>
            <p style={{ 
              color: '#374151', 
              fontSize: '0.9rem',
              marginBottom: '1rem' 
            }}>
              Clean, working admin interface with real API integration. Features dashboard overview, stats display, and navigation between sections.
            </p>
            <a 
              href="/admin" 
              style={{ 
                display: 'inline-block',
                color: 'white', 
                backgroundColor: '#16a34a',
                textDecoration: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                fontWeight: '600',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              Go to Simple Admin →
            </a>
          </div>

          {/* Full Featured Admin */}
          <div style={{ 
            backgroundColor: '#fef3c7', 
            padding: '1.5rem', 
            borderRadius: '8px',
            border: '2px solid #f59e0b'
          }}>
            <h2 style={{ 
              color: '#92400e', 
              fontWeight: '600',
              fontSize: '1.25rem',
              marginBottom: '0.5rem'
            }}>
              ⚡ Full Featured Admin Dashboard
            </h2>
            <p style={{ 
              color: '#374151', 
              fontSize: '0.9rem',
              marginBottom: '1rem' 
            }}>
              Complete admin portal with real-time metrics, activity feed, commission management, and location hierarchy. May have loading issues due to complex components.
            </p>
            <a 
              href="/admin-full" 
              style={{ 
                display: 'inline-block',
                color: 'white', 
                backgroundColor: '#f59e0b',
                textDecoration: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                fontWeight: '600',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              Try Full Admin →
            </a>
          </div>

          {/* Debug/Test Page */}
          <div style={{ 
            backgroundColor: '#e0f2fe', 
            padding: '1.5rem', 
            borderRadius: '8px',
            border: '2px solid #0ea5e9'
          }}>
            <h2 style={{ 
              color: '#0c4a6e', 
              fontWeight: '600',
              fontSize: '1.25rem',
              marginBottom: '0.5rem'
            }}>
              🛠️ Debug Test Page
            </h2>
            <p style={{ 
              color: '#374151', 
              fontSize: '0.9rem',
              marginBottom: '1rem' 
            }}>
              Basic test page to verify frontend/backend connectivity and debug any issues.
            </p>
            <a 
              href="/admin-test" 
              style={{ 
                display: 'inline-block',
                color: 'white', 
                backgroundColor: '#0ea5e9',
                textDecoration: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                fontWeight: '600',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              Debug Page →
            </a>
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#f9fafb', 
          padding: '1.5rem', 
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ 
            color: '#374151', 
            fontWeight: '600', 
            marginBottom: '1rem',
            fontSize: '1.125rem'
          }}>
            🔧 Backend Status
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                <strong>Backend API:</strong>
              </p>
              <p style={{ color: '#374151', fontSize: '0.875rem', margin: 0 }}>
                http://localhost:3000
              </p>
            </div>
            <div>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                <strong>Frontend:</strong>
              </p>
              <p style={{ color: '#374151', fontSize: '0.875rem', margin: 0 }}>
                http://localhost:3001
              </p>
            </div>
            <div>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem 0' }}>
                <strong>API Explorer:</strong>
              </p>
              <a 
                href="http://localhost:3000/explorer" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ color: '#3b82f6', fontSize: '0.875rem', textDecoration: 'none' }}
              >
                LoopBack Explorer
              </a>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <a 
            href="/" 
            style={{ 
              color: '#6b7280', 
              textDecoration: 'none',
              fontSize: '0.875rem'
            }}
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminNavigation;