import React from 'react';

function AppMinimal() {
  console.log('AppMinimal rendering...');
  
  return (
    <div style={{ padding: '20px', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <header style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ 
            width: '56px', 
            height: '56px', 
            backgroundColor: '#007bff', 
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '16px'
          }}>
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>EN</span>
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#333' }}>Expert Near</h1>
            <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Elite Local Professionals</p>
          </div>
        </div>
      </header>

      <main style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '48px', marginBottom: '20px', color: '#333' }}>
          The Future of <span style={{ color: '#007bff' }}>Local Services</span>
        </h2>
        <p style={{ fontSize: '18px', color: '#666', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
          Revolutionary platform connecting premium local experts with discerning clients. 
          Experience excellence, delivered.
        </p>

        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '60px' }}>
          <div style={{ 
            padding: '40px', 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            minWidth: '200px',
            cursor: 'pointer'
          }}>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>👤 For Customers</h3>
            <p style={{ color: '#666' }}>Find verified experts for any service</p>
          </div>
          
          <div style={{ 
            padding: '40px', 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            minWidth: '200px',
            cursor: 'pointer'
          }}>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>🔧 For Experts</h3>
            <p style={{ color: '#666' }}>Grow your business with premium clients</p>
          </div>
          
          <div style={{ 
            padding: '40px', 
            backgroundColor: 'white', 
            borderRadius: '16px', 
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            minWidth: '200px',
            cursor: 'pointer'
          }}>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>⚙️ Admin Panel</h3>
            <p style={{ color: '#666' }}>Manage platform operations</p>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '20px', color: '#333' }}>Popular Services</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <h4 style={{ color: '#007bff' }}>🏠 Home Services</h4>
              <p style={{ fontSize: '14px', color: '#666' }}>Cleaning, repairs, maintenance</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <h4 style={{ color: '#28a745' }}>💼 Professional Services</h4>
              <p style={{ fontSize: '14px', color: '#666' }}>Consulting, accounting, legal</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <h4 style={{ color: '#dc3545' }}>🎨 Creative Services</h4>
              <p style={{ fontSize: '14px', color: '#666' }}>Design, photography, marketing</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AppMinimal;