import React from 'react';
import { Link } from 'react-router-dom';

const SimpleHome: React.FC = () => {
  return (
    <div>
      {/* Header */}
      <header className="header">
        <div className="container">
          <nav className="nav">
            <Link to="/" className="logo">Expert Near</Link>
            <ul className="nav-links">
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/how-it-works">How it Works</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1>Find Expert Services Near You</h1>
          <p>Connect with skilled technicians and service experts in your village and surrounding areas.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/services" className="btn btn-primary">Find Services</Link>
            <Link to="/become-expert" className="btn btn-secondary">Become an Expert</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2>Why Choose Expert Near?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Easy Search</h3>
              <p>Find services by location - from your village to mandal and district level.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Trusted Experts</h3>
              <p>All experts are verified and have ratings from previous customers.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Quality Service</h3>
              <p>Transparent pricing and quality assurance for all services.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#1f2937', color: 'white', padding: '2rem 0', textAlign: 'center' }}>
        <div className="container">
          <p>&copy; 2024 Expert Near. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default SimpleHome;