import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  userType: string;
  isVerified: boolean;
}

const CustomerDashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-premium-gradient">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user || user.userType !== 'customer') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-vh-100 bg-premium-gradient">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg glass-card-premium">
        <div className="container-fluid px-4">
          <div className="d-flex align-items-center">
            <div className="bg-gradient-primary-premium rounded-4 d-flex align-items-center justify-content-center shadow-premium me-3" style={{width: '48px', height: '48px'}}>
              <span className="text-white fw-bold fs-5">EN</span>
            </div>
            <div>
              <h5 className="mb-0 text-dark">Expert Near</h5>
              <small className="text-muted">Customer Dashboard</small>
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="d-none d-md-block">
              <span className="text-muted">Welcome, </span>
              <span className="fw-semibold text-dark">{user.firstName}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="btn btn-outline-danger btn-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="container-fluid px-4 py-5">
        {/* Welcome Section */}
        <div className="row mb-5">
          <div className="col-12">
            <div className="glass-card-premium p-4 p-md-5">
              <div className="d-flex align-items-center justify-content-between flex-wrap">
                <div>
                  <h1 className="heading-premium text-dark mb-2">
                    Welcome back, {user.firstName}! 👋
                  </h1>
                  <p className="text-muted mb-0">
                    Find and book trusted professionals for all your service needs
                  </p>
                </div>
                <div className="text-end d-none d-lg-block">
                  <div className="bg-gradient-primary-premium text-white rounded-3 p-3 shadow-premium">
                    <div className="fw-bold">Account Status</div>
                    <div className="small">
                      {user.isVerified ? (
                        <><span className="text-success">✓</span> Verified Customer</>
                      ) : (
                        <><span className="text-warning">⚠</span> Verification Pending</>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="row g-4 mb-5">
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-primary-premium rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">📋</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">0</h3>
              <small className="text-muted">Active Bookings</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-secondary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">✅</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">0</h3>
              <small className="text-muted">Completed Services</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-gold rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">⭐</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">5.0</h3>
              <small className="text-muted">Average Rating</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-purple-premium rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">💰</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">$0</h3>
              <small className="text-muted">Total Spent</small>
            </div>
          </div>
        </div>

        {/* Service Categories */}
        <div className="row mb-5">
          <div className="col-12">
            <h2 className="heading-premium text-dark mb-4">Book a Service</h2>
          </div>
          {[
            { icon: '🏠', title: 'Home Services', description: 'Cleaning, repairs, maintenance', color: 'primary-premium' },
            { icon: '⚡', title: 'Emergency Services', description: 'Urgent repairs, 24/7 available', color: 'purple-premium' },
            { icon: '🔧', title: 'Professional Services', description: 'Consulting, technical support', color: 'secondary-premium' },
            { icon: '📱', title: 'Digital Services', description: 'Tech support, automation', color: 'gold' },
            { icon: '🎨', title: 'Creative Services', description: 'Design, photography, content', color: 'primary-premium' },
            { icon: '🚗', title: 'Automotive', description: 'Car maintenance, detailing', color: 'purple-premium' }
          ].map((service, index) => (
            <div key={index} className="col-md-6 col-lg-4 mb-4">
              <div className="glass-card-premium p-4 hover-premium h-100">
                <div className={`bg-gradient-${service.color} rounded-circle d-flex align-items-center justify-content-center mb-3`} style={{width: '56px', height: '56px'}}>
                  <span className="fs-3">{service.icon}</span>
                </div>
                <h5 className="heading-premium text-dark mb-2">{service.title}</h5>
                <p className="text-muted mb-3">{service.description}</p>
                <button className="btn-premium bg-gradient-primary-premium text-white w-100">
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="row">
          <div className="col-lg-8">
            <div className="glass-card-premium p-4">
              <h3 className="heading-premium text-dark mb-4">Recent Activity</h3>
              <div className="text-center py-5">
                <div className="text-muted mb-3">
                  <svg width="64" height="64" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-muted">No bookings yet</p>
                <button className="btn-premium bg-gradient-primary-premium text-white">
                  Book Your First Service
                </button>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="glass-card-premium p-4">
              <h4 className="heading-premium text-dark mb-3">Account Details</h4>
              <div className="mb-3">
                <label className="small text-muted">Name</label>
                <div className="fw-semibold">{user.firstName} {user.lastName}</div>
              </div>
              <div className="mb-3">
                <label className="small text-muted">Email</label>
                <div className="fw-semibold">{user.email}</div>
              </div>
              <div className="mb-3">
                <label className="small text-muted">Phone</label>
                <div className="fw-semibold">{user.phone}</div>
              </div>
              <div className="mb-4">
                <label className="small text-muted">Member Since</label>
                <div className="fw-semibold">Today</div>
              </div>
              <button className="btn btn-outline-primary w-100">
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;