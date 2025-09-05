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
  businessName?: string;
  profileStatus?: string;
}

const ExpertDashboard = () => {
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

  if (!user || user.userType !== 'expert') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-vh-100 bg-premium-gradient">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg glass-card-premium">
        <div className="container-fluid px-4">
          <div className="d-flex align-items-center">
            <div className="bg-gradient-secondary rounded-4 d-flex align-items-center justify-content-center shadow-premium me-3" style={{width: '48px', height: '48px'}}>
              <span className="text-white fw-bold fs-5">EN</span>
            </div>
            <div>
              <h5 className="mb-0 text-dark">Expert Near</h5>
              <small className="text-muted">Expert Dashboard</small>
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
                    Welcome, {user.firstName}! 🚀
                  </h1>
                  <p className="text-muted mb-0">
                    Manage your services and connect with customers
                  </p>
                </div>
                <div className="text-end d-none d-lg-block">
                  <div className="bg-gradient-secondary text-white rounded-3 p-3 shadow-premium">
                    <div className="fw-bold">Expert Status</div>
                    <div className="small">
                      {user.profileStatus === 'approved' ? (
                        <><span className="text-success">✓</span> Verified Expert</>
                      ) : (
                        <><span className="text-warning">⚠</span> Approval Pending</>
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
              <div className="bg-gradient-secondary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">📋</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">0</h3>
              <small className="text-muted">Active Jobs</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-gold rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
                <span className="text-white fs-4">✅</span>
              </div>
              <h3 className="heading-premium text-dark mb-1">0</h3>
              <small className="text-muted">Completed Jobs</small>
            </div>
          </div>
          <div className="col-md-3">
            <div className="glass-card-premium p-4 text-center hover-premium">
              <div className="bg-gradient-primary-premium rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{width: '56px', height: '56px'}}>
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
              <small className="text-muted">Total Earned</small>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="row mb-5">
          <div className="col-12">
            <h2 className="heading-premium text-dark mb-4">Quick Actions</h2>
          </div>
          {[
            { icon: '📝', title: 'Create Service', description: 'Add new services you offer', color: 'primary-premium' },
            { icon: '📊', title: 'View Analytics', description: 'Check your performance metrics', color: 'secondary' },
            { icon: '💬', title: 'Messages', description: 'Communicate with customers', color: 'purple-premium' },
            { icon: '⚙️', title: 'Settings', description: 'Manage your profile and preferences', color: 'gold' }
          ].map((action, index) => (
            <div key={index} className="col-md-6 col-lg-3 mb-4">
              <div className="glass-card-premium p-4 hover-premium h-100 text-center">
                <div className={`bg-gradient-${action.color} rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3`} style={{width: '56px', height: '56px'}}>
                  <span className="fs-3">{action.icon}</span>
                </div>
                <h5 className="heading-premium text-dark mb-2">{action.title}</h5>
                <p className="text-muted mb-3 small">{action.description}</p>
                <button className="btn-premium bg-gradient-secondary text-white w-100">
                  {action.title}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity & Business Profile */}
        <div className="row">
          <div className="col-lg-8">
            <div className="glass-card-premium p-4">
              <h3 className="heading-premium text-dark mb-4">Recent Activity</h3>
              <div className="text-center py-5">
                <div className="text-muted mb-3">
                  <svg width="64" height="64" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-muted">No recent activity</p>
                <button className="btn-premium bg-gradient-secondary text-white">
                  Start Taking Jobs
                </button>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="glass-card-premium p-4">
              <h4 className="heading-premium text-dark mb-3">Business Profile</h4>
              <div className="mb-3">
                <label className="small text-muted">Business Name</label>
                <div className="fw-semibold">{user.businessName || 'Not specified'}</div>
              </div>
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
              <button className="btn btn-outline-secondary w-100 mb-2">
                Edit Profile
              </button>
              <button className="btn btn-outline-primary w-100">
                Manage Services
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpertDashboard;