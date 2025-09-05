import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const SimpleLogin: React.FC = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setStep('otp');
      setIsLoading(false);
      alert('OTP sent to ' + phone + ' (This is a demo)');
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      alert('Login successful! (This is a demo)');
    }, 1000);
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" className="logo">Expert Near</Link>
          <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
            {step === 'phone' ? 'Sign in to your account' : 'Verify OTP'}
          </h2>
          {step === 'phone' ? (
            <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
              Or <Link to="/register" style={{ color: '#3b82f6' }}>create a new account</Link>
            </p>
          ) : (
            <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
              We sent a code to {phone}
            </p>
          )}
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label htmlFor="phone" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                required
                className="form-input"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              {isLoading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="form-group">
              <label htmlFor="otp" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                OTP Code
              </label>
              <input
                id="otp"
                type="text"
                required
                className="form-input"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => alert('OTP resent (demo)')}
                style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/" style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SimpleLogin;