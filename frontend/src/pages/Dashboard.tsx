import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimpleAuth } from '../context/SimpleAuthContext';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useSimpleAuth();

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <header style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ color: '#1f2937', fontSize: '1.5rem', fontWeight: '600' }}>
            Expert Near Dashboard
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: '#6b7280' }}>
            Welcome, {user.firstName} {user.lastName}
          </span>
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: '#dc2626',
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main style={{ padding: '2rem' }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          padding: '2rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ color: '#1f2937', marginBottom: '1rem' }}>User Profile</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <div>
              <strong>Phone:</strong> {user.phone}
            </div>
            <div>
              <strong>Role:</strong> {user.role}
            </div>
            <div>
              <strong>Status:</strong> {user.status}
            </div>
            {user.email && (
              <div>
                <strong>Email:</strong> {user.email}
              </div>
            )}
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          padding: '2rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ color: '#1f2937', marginBottom: '1rem' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {user.role === 'customer' && (
              <>
                <button className="btn btn-primary">Find Services</button>
                <button className="btn btn-secondary">My Bookings</button>
              </>
            )}
            {user.role === 'expert' && (
              <>
                <button className="btn btn-primary">My Services</button>
                <button className="btn btn-secondary">Pending Bookings</button>
                <button className="btn btn-secondary">KYC Status</button>
              </>
            )}
            {(user.role === 'admin' || user.role === 'super_admin') && (
              <>
                <button className="btn btn-primary">Manage Users</button>
                <button className="btn btn-secondary">Manage Services</button>
                <button className="btn btn-secondary">Reports</button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;