import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSimpleAuth } from '../context/SimpleAuthContext';

const IntegratedLogin: React.FC = () => {
  const [step, setStep] = useState<'contact' | 'otp'>('contact');
  const [contact, setContact] = useState('');
  const [contactType, setContactType] = useState<'phone' | 'email'>('email');
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  
  const { sendOTP, login, isLoading, error, clearError } = useSimpleAuth();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
    // Validate contact input
    if (!contact) {
      alert(`Please enter a valid ${contactType}`);
      return;
    }

    if (contactType === 'phone' && contact.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }

    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      alert('Please enter a valid email address');
      return;
    }

    try {
      await sendOTP(contact, contactType === 'email'); 
      setStep('otp');
      const method = contactType === 'email' ? 'email' : 'SMS';
      alert(`OTP sent successfully via ${method}! ${contactType === 'phone' ? 'Check console for development OTP.' : 'Check your email.'}`);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
    if (!otp || otp.length !== 6) {
      alert('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await login(contact, otp, contactType === 'email');
      alert('Login successful!');
      navigate('/dashboard');
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleResendOtp = async () => {
    try {
      await sendOTP(contact, contactType === 'email');
      const method = contactType === 'email' ? 'email' : 'SMS';
      alert(`OTP resent successfully via ${method}!`);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" className="logo">Expert Near</Link>
          <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
            {step === 'contact' ? 'Sign in to your account' : 'Verify OTP'}
          </h2>
          {step === 'contact' ? (
            <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
              Or <Link to="/register" style={{ color: '#3b82f6' }}>create a new account</Link>
            </p>
          ) : (
            <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
              We sent a code to {contact}
            </p>
          )}
        </div>

        {error && (
          <div style={{ 
            color: '#dc2626', 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca',
            borderRadius: '0.375rem',
            padding: '0.75rem',
            marginBottom: '1rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        {step === 'contact' ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                Login Method
              </label>
              <div style={{ 
                backgroundColor: '#dbeafe', 
                border: '1px solid #3b82f6', 
                borderRadius: '0.375rem', 
                padding: '1rem', 
                marginBottom: '1rem',
                fontSize: '0.875rem'
              }}>
                <strong>📧 Email Verification Only</strong><br />
                SMS verification is currently disabled. All OTP codes will be sent to your email address for security and reliability.
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <label style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  cursor: 'not-allowed', 
                  opacity: 0.5 
                }}>
                  <input
                    type="radio"
                    name="contactType"
                    value="phone"
                    checked={contactType === 'phone'}
                    disabled={true}
                    style={{ marginRight: '0.5rem' }}
                  />
                  Phone Number (Temporarily Disabled)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="contactType"
                    value="email"
                    checked={contactType === 'email'}
                    onChange={(e) => {
                      setContactType('email');
                      setContact('');
                    }}
                    style={{ marginRight: '0.5rem' }}
                  />
                  Email Address
                </label>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contact" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                {contactType === 'phone' ? 'Phone Number' : 'Email Address'}
              </label>
              <input
                id="contact"
                type={contactType === 'phone' ? 'tel' : 'email'}
                required
                className="form-input"
                placeholder={contactType === 'phone' 
                  ? 'Enter your phone number (e.g., +919876543210)' 
                  : 'Enter your email address'
                }
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
              <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                {contactType === 'phone' 
                  ? 'Enter phone number with country code (e.g., +919876543210)'
                  : 'We\'ll send the OTP to your email address'
                }
              </small>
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
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }}
              />
              <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                {contactType === 'phone' 
                  ? 'Check browser console for development OTP (since we\'re not using real SMS)'
                  : 'Check your email for the OTP code'
                }
              </small>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => {
                  setStep('contact');
                  setOtp('');
                  clearError();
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
                onClick={handleResendOtp}
                disabled={isLoading}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: isLoading ? '#9ca3af' : '#3b82f6', 
                  cursor: isLoading ? 'not-allowed' : 'pointer', 
                  textDecoration: 'underline' 
                }}
              >
                {isLoading ? 'Sending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/" style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            ← Back to Home
          </Link>
        </div>

        {/* Development Helper */}
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem', 
          backgroundColor: '#f3f4f6', 
          borderRadius: '0.375rem',
          fontSize: '0.875rem'
        }}>
          <strong>Development Note:</strong>
          <br />
          • Phone OTP will be logged to browser console (F12)
          <br />
          • Email OTP will be sent to your actual email address
          <br />
          • Backend API: <code>http://localhost:3000</code>
          <br />
          • You can test with any phone number or email format
        </div>
      </div>
    </div>
  );
};

export default IntegratedLogin;