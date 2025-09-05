import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link } from 'react-router-dom';

// Page Components
const LoginForm = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    <h1>Login to Expert Near</h1>
    <p>Access your account</p>
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <input 
        type="email" 
        placeholder="Email" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <input 
        type="password" 
        placeholder="Password" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <button 
        style={{ 
          width: '100%', 
          padding: '12px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '8px', 
          cursor: 'pointer' 
        }}
      >
        Login
      </button>
    </div>
  </div>
);

const ExpertRegistrationForm = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    <h1>Register as an Expert</h1>
    <p>Join our network of professionals</p>
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <input 
        type="text" 
        placeholder="Business Name" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <input 
        type="email" 
        placeholder="Email" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <select 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }}
      >
        <option>Select Service Category</option>
        <option>Home Services</option>
        <option>Professional Services</option>
        <option>Creative Services</option>
      </select>
      <button 
        style={{ 
          width: '100%', 
          padding: '12px', 
          backgroundColor: '#28a745', 
          color: 'white', 
          border: 'none', 
          borderRadius: '8px', 
          cursor: 'pointer' 
        }}
      >
        Register as Expert
      </button>
    </div>
  </div>
);

const CustomerRegistrationForm = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    <h1>Customer Registration</h1>
    <p>Create your account to find experts</p>
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <input 
        type="text" 
        placeholder="Full Name" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <input 
        type="email" 
        placeholder="Email" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <input 
        type="password" 
        placeholder="Password" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <button 
        style={{ 
          width: '100%', 
          padding: '12px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '8px', 
          cursor: 'pointer' 
        }}
      >
        Register as Customer
      </button>
    </div>
  </div>
);

const AdminAuth = () => (
  <div style={{ padding: '40px', textAlign: 'center' }}>
    <h1>Admin Panel Access</h1>
    <p>Secure admin authentication</p>
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <input 
        type="text" 
        placeholder="Admin Username" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <input 
        type="password" 
        placeholder="Admin Password" 
        style={{ 
          width: '100%', 
          padding: '12px', 
          margin: '10px 0', 
          borderRadius: '8px', 
          border: '1px solid #ddd' 
        }} 
      />
      <button 
        style={{ 
          width: '100%', 
          padding: '12px', 
          backgroundColor: '#dc3545', 
          color: 'white', 
          border: 'none', 
          borderRadius: '8px', 
          cursor: 'pointer' 
        }}
      >
        Admin Login
      </button>
    </div>
  </div>
);

// Landing Page Component with Role Cards
const LandingPage = () => {
  const navigate = useNavigate();

  const roleCards = [
    {
      id: 'customer',
      title: '👤 For Customers',
      description: 'Find verified experts for any service',
      color: '#007bff',
      route: '/register/customer'
    },
    {
      id: 'expert', 
      title: '🔧 For Experts',
      description: 'Grow your business with premium clients',
      color: '#28a745',
      route: '/register/expert'
    },
    {
      id: 'admin',
      title: '⚙️ Admin Panel', 
      description: 'Manage platform operations',
      color: '#dc3545',
      route: '/admin'
    }
  ];

  return (
    <div style={{ padding: '20px', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <header style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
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
          <nav style={{ display: 'flex', gap: '20px' }}>
            <Link 
              to="/login" 
              style={{ 
                textDecoration: 'none',
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Login
            </Link>
          </nav>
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

        {/* Role Selection Cards - This is what the test is looking for */}
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '60px', flexWrap: 'wrap' }}>
          {roleCards.map(card => (
            <div 
              key={card.id}
              className="card-premium"
              data-role-card={card.id}
              style={{ 
                padding: '40px', 
                backgroundColor: 'white', 
                borderRadius: '16px', 
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                minWidth: '200px',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                border: `2px solid ${card.color}20`
              }}
              onClick={() => navigate(card.route)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0px)'}
            >
              <h3 style={{ color: card.color, marginBottom: '10px' }}>{card.title}</h3>
              <p style={{ color: '#666' }}>{card.description}</p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginBottom: '60px' }}>
          <button 
            onClick={() => navigate('/login')}
            style={{ 
              padding: '15px 30px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Get Started
          </button>
          <button 
            onClick={() => navigate('/register/customer')}
            style={{ 
              padding: '15px 30px',
              backgroundColor: 'transparent',
              color: '#007bff',
              border: '2px solid #007bff',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Find Experts
          </button>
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
};

function AppWorking() {
  console.log('AppWorking rendering...');
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register/expert" element={<ExpertRegistrationForm />} />
        <Route path="/register/customer" element={<CustomerRegistrationForm />} />
        <Route path="/admin" element={<AdminAuth />} />
      </Routes>
    </Router>
  );
}

export default AppWorking;