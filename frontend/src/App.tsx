import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import CustomerDashboard from './pages/CustomerDashboard';
import ExpertDashboard from './pages/ExpertDashboard';
import ServicesOverview from './components/ServicesOverview';
import ServiceExploration from './components/ServiceExploration';
import Booking from './pages/Booking';
import ExpertNearLogo from './components/ExpertNearLogo';
// Temporarily disable auth components to fix import issues
const LoginForm = () => {
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Login successful:', data.user);
        toast.success(`Welcome back, ${data.user.firstName}!`);
        
        // Redirect based on user role
        if (data.user.userType === 'customer') {
          navigate('/dashboard/customer');
        } else if (data.user.userType === 'expert') {
          navigate('/dashboard/expert');
        }
      } else {
        setErrors({ general: data.message });
        if (data.message.includes('Invalid credentials')) {
          toast.error('Invalid email or password. Please check your credentials.');
        } else if (data.message.includes('User not found')) {
          toast.error('No account found with this email. Please register first.');
        } else {
          toast.error(data.message || 'Login failed');
        }
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
      if (error instanceof Error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          toast.error('Unable to connect to server. Please check your internet connection.');
        } else if (error.name === 'SyntaxError') {
          toast.error('Server returned invalid response. Please try again later.');
        } else {
          toast.error('Login failed due to network error. Please try again.');
        }
      }
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-premium-gradient position-relative">
      {/* Background Elements */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{zIndex: -1}}>
        <div className="position-absolute" style={{top: '15%', left: '10%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 8s ease-in-out infinite'}}></div>
        <div className="position-absolute" style={{top: '60%', right: '15%', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 10s ease-in-out infinite reverse'}}></div>
      </div>

      <div className="container-fluid px-4 py-5">
        <div className="row justify-content-center align-items-center min-vh-100">
          <div className="col-12 col-md-6 col-lg-4">
            {/* Back to Home Link */}
            <div className="mb-4">
              <a href="/" className="text-decoration-none d-flex align-items-center text-muted hover-premium">
                <svg width="20" height="20" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Expert Near
              </a>
            </div>

            {/* Login Card */}
            <div className="glass-card-premium p-4 p-md-5 shadow-premium hover-glow">
              {/* Header */}
              <div className="text-center mb-4">
                <div className="bg-gradient-primary-premium rounded-4 d-flex align-items-center justify-content-center shadow-premium mx-auto mb-3" style={{width: '64px', height: '64px'}}>
                  <span className="text-white fw-bold fs-3">EN</span>
                </div>
                <h1 className="heading-premium text-dark mb-2">Welcome Back</h1>
                <p className="text-muted">Sign in to your Expert Near account</p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit}>
                {/* Email Field */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">Email Address</label>
                  <div className="position-relative">
                    <input
                      type="email"
                      name="email"
                      className="form-control form-control-lg glass-input"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                    <div className="position-absolute top-50 end-0 translate-middle-y me-3">
                      <svg width="20" height="20" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Password Field */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">Password</label>
                  <div className="position-relative">
                    <input
                      type="password"
                      name="password"
                      className="form-control form-control-lg glass-input"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <div className="position-absolute top-50 end-0 translate-middle-y me-3">
                      <svg width="20" height="20" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      className="form-check-input"
                      id="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                    />
                    <label className="form-check-label small text-muted" htmlFor="rememberMe">
                      Remember me
                    </label>
                  </div>
                  <a href="/forgot-password" className="small text-primary text-decoration-none hover-premium">
                    Forgot password?
                  </a>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" 
                  className="btn-premium bg-gradient-primary-premium text-white w-100 fw-bold hover-gradient shadow-premium mb-4"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>

                {/* Divider */}
                <div className="position-relative mb-4">
                  <hr className="text-muted" />
                  <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">or</span>
                </div>

                {/* Social Login */}
                <div className="row g-2 mb-4">
                  <div className="col-6">
                    <button type="button" className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center py-2">
                      <svg width="18" height="18" className="me-2" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </button>
                  </div>
                  <div className="col-6">
                    <button type="button" className="btn btn-outline-dark w-100 d-flex align-items-center justify-content-center py-2">
                      <svg width="18" height="18" className="me-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                      </svg>
                      Twitter
                    </button>
                  </div>
                </div>

                {/* Registration Link */}
                <div className="text-center">
                  <p className="text-muted small mb-0">
                    Don't have an account? 
                    <a href="/register/customer" className="text-primary text-decoration-none fw-semibold ms-1">
                      Sign up here
                    </a>
                  </p>
                </div>
              </form>
            </div>

            {/* Expert Login Link */}
            <div className="text-center mt-4">
              <p className="text-muted small">
                Are you a service provider? 
                <a href="/register/expert" className="text-success text-decoration-none fw-semibold ms-1">
                  Join as Expert
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const ExpertRegistrationForm = () => {
  const [formData, setFormData] = useState({
    // Basic Info
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', 
    phone: '', businessName: '', businessType: '',
    // Professional Info
    experience: '', hourlyRate: '', serviceCategories: [], skills: '',
    description: '', certifications: '',
    // Business Info
    businessAddress: '', serviceAreas: '', availability: '', portfolio: '',
    // Legal
    businessLicense: '', insurance: '', backgroundCheck: false,
    agreeTerms: false, marketingEmails: true
  });
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/register/expert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Expert registration successful:', data.user);
        toast.success(`Welcome to Expert Near, ${data.user.firstName}!`);
        navigate('/dashboard/expert');
      } else {
        if (data.message.includes('already exists')) {
          toast.error('An account with this email already exists. Please use a different email or try logging in.');
        } else if (data.message.includes('password')) {
          toast.error('Password requirements not met. Please ensure it\'s at least 8 characters long.');
        } else if (data.message.includes('email')) {
          toast.error('Please provide a valid email address.');
        } else if (data.message.includes('business')) {
          toast.error('Business information is required. Please fill in all business details.');
        } else {
          toast.error(data.message || 'Registration failed. Please check your information.');
        }
        console.error('Registration failed:', data.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error('Unable to connect to server. Please check your internet connection.');
      } else if (error.name === 'SyntaxError') {
        toast.error('Server returned invalid response. Please try again later.');
      } else {
        toast.error('Registration failed due to network error. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <div className="min-vh-100 bg-premium-gradient position-relative">
      {/* Background Elements */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{zIndex: -1}}>
        <div className="position-absolute" style={{top: '10%', right: '5%', width: '220px', height: '220px', background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 12s ease-in-out infinite'}}></div>
        <div className="position-absolute" style={{top: '60%', left: '8%', width: '160px', height: '160px', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 8s ease-in-out infinite reverse'}}></div>
      </div>

      <div className="container-fluid px-4 py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8">
            {/* Back Link */}
            <div className="mb-4">
              <a href="/" className="text-decoration-none d-flex align-items-center text-muted hover-premium">
                <svg width="20" height="20" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Expert Near
              </a>
            </div>

            {/* Registration Card */}
            <div className="glass-card-premium p-4 p-md-5 shadow-premium">
              {/* Header */}
              <div className="text-center mb-5">
                <div className="bg-gradient-secondary rounded-4 d-flex align-items-center justify-content-center shadow-premium mx-auto mb-3" style={{width: '64px', height: '64px'}}>
                  <span className="text-white fw-bold fs-3">🔧</span>
                </div>
                <h1 className="heading-premium text-dark mb-2">Expert Registration</h1>
                <p className="text-muted">Join as a verified professional on Expert Near</p>
                
                {/* Advanced Progress Steps */}
                <div className="d-flex justify-content-center align-items-center mb-4 mt-4">
                  {[1, 2, 3, 4].map((stepNum, index) => (
                    <div key={stepNum} className="d-flex align-items-center">
                      <div className={`rounded-circle d-flex align-items-center justify-content-center ${step >= stepNum ? 'bg-gradient-secondary text-white' : 'bg-light text-muted'}`} style={{width: '36px', height: '36px', fontSize: '14px'}}>
                        {step > stepNum ? '✓' : stepNum}
                      </div>
                      {index < 3 && <div className={`flex-fill mx-2 ${step > stepNum ? 'bg-success' : 'bg-light'}`} style={{height: '2px'}}></div>}
                    </div>
                  ))}
                </div>
                <div className="d-flex justify-content-between text-center">
                  <small className={`${step >= 1 ? 'text-success' : 'text-muted'}`}>Basic Info</small>
                  <small className={`${step >= 2 ? 'text-success' : 'text-muted'}`}>Professional</small>
                  <small className={`${step >= 3 ? 'text-success' : 'text-muted'}`}>Business</small>
                  <small className={`${step >= 4 ? 'text-success' : 'text-muted'}`}>Verification</small>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Step 1: Basic Information */}
                {step === 1 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-success">👤 Basic Information</h5>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">First Name *</label>
                        <input
                          type="text"
                          name="firstName"
                          className="form-control form-control-lg glass-input"
                          placeholder="Your first name"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">Last Name *</label>
                        <input
                          type="text"
                          name="lastName"
                          className="form-control form-control-lg glass-input"
                          placeholder="Your last name"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="row mb-3">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">Email Address *</label>
                        <input
                          type="email"
                          name="email"
                          className="form-control form-control-lg glass-input"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark">Phone Number *</label>
                        <input
                          type="tel"
                          name="phone"
                          className="form-control form-control-lg glass-input"
                          placeholder="+1 (555) 123-4567"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="row mb-3">
                      <div className="col-md-8 mb-3">
                        <label className="form-label fw-semibold text-dark">Business Name *</label>
                        <input
                          type="text"
                          name="businessName"
                          className="form-control form-control-lg glass-input"
                          placeholder="Your business or professional name"
                          value={formData.businessName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-semibold text-dark">Business Type *</label>
                        <select name="businessType" className="form-control form-control-lg glass-input" value={formData.businessType} onChange={handleChange} required>
                          <option value="">Select type</option>
                          <option value="individual">Individual</option>
                          <option value="llc">LLC</option>
                          <option value="corporation">Corporation</option>
                          <option value="partnership">Partnership</option>
                        </select>
                      </div>
                    </div>
                    <div className="row mb-4">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">Password *</label>
                        <input
                          type="password"
                          name="password"
                          className="form-control form-control-lg glass-input"
                          placeholder="Create strong password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark">Confirm Password *</label>
                        <input
                          type="password"
                          name="confirmPassword"
                          className="form-control form-control-lg glass-input"
                          placeholder="Confirm password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <button type="button" onClick={nextStep} className="btn-premium bg-gradient-secondary text-white w-100 fw-bold">
                      Continue to Professional Info →
                    </button>
                  </div>
                )}

                {/* Step 2: Professional Information */}
                {step === 2 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-success">🎓 Professional Information</h5>
                    <div className="row mb-3">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">Years of Experience *</label>
                        <select name="experience" className="form-control form-control-lg glass-input" value={formData.experience} onChange={handleChange} required>
                          <option value="">Select experience</option>
                          <option value="0-1">0-1 years</option>
                          <option value="2-5">2-5 years</option>
                          <option value="6-10">6-10 years</option>
                          <option value="10+">10+ years</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark">Hourly Rate *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light">$</span>
                          <input
                            type="number"
                            name="hourlyRate"
                            className="form-control form-control-lg glass-input"
                            placeholder="50"
                            value={formData.hourlyRate}
                            onChange={handleChange}
                            required
                          />
                          <span className="input-group-text bg-light">/hr</span>
                        </div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Service Categories *</label>
                      <div className="row">
                        {['Home Services', 'Professional Services', 'Creative Services', 'Tech Support', 'Health & Wellness', 'Education'].map(category => (
                          <div key={category} className="col-md-6 col-lg-4 mb-2">
                            <div className="form-check">
                              <input className="form-check-input" type="checkbox" id={category} />
                              <label className="form-check-label small text-dark" htmlFor={category}>
                                {category}
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Key Skills & Expertise *</label>
                      <input
                        type="text"
                        name="skills"
                        className="form-control form-control-lg glass-input"
                        placeholder="e.g., Plumbing, Electrical, HVAC, Project Management"
                        value={formData.skills}
                        onChange={handleChange}
                        required
                      />
                      <div className="small text-muted mt-1">Separate skills with commas</div>
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">Professional Description *</label>
                      <textarea
                        name="description"
                        className="form-control glass-input"
                        rows={4}
                        placeholder="Describe your services, experience, and what makes you unique..."
                        value={formData.description}
                        onChange={handleChange}
                        required
                      ></textarea>
                    </div>
                    <div className="d-flex gap-3">
                      <button type="button" onClick={prevStep} className="btn btn-outline-success flex-fill">
                        ← Back
                      </button>
                      <button type="button" onClick={nextStep} className="btn-premium bg-gradient-secondary text-white flex-fill fw-bold">
                        Continue to Business →
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Business Information */}
                {step === 3 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-success">🏢 Business Information</h5>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Business Address *</label>
                      <input
                        type="text"
                        name="businessAddress"
                        className="form-control form-control-lg glass-input"
                        placeholder="Your business address"
                        value={formData.businessAddress}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Service Areas *</label>
                      <input
                        type="text"
                        name="serviceAreas"
                        className="form-control form-control-lg glass-input"
                        placeholder="Cities/areas you serve (e.g., San Francisco, Oakland, Berkeley)"
                        value={formData.serviceAreas}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Availability *</label>
                      <select name="availability" className="form-control form-control-lg glass-input" value={formData.availability} onChange={handleChange} required>
                        <option value="">Select availability</option>
                        <option value="weekdays">Weekdays only</option>
                        <option value="weekends">Weekends only</option>
                        <option value="24-7">24/7 Available</option>
                        <option value="flexible">Flexible schedule</option>
                      </select>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Certifications & Licenses</label>
                      <textarea
                        name="certifications"
                        className="form-control glass-input"
                        rows={3}
                        placeholder="List any professional certifications, licenses, or qualifications..."
                        value={formData.certifications}
                        onChange={handleChange}
                      ></textarea>
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">Portfolio/Website</label>
                      <input
                        type="url"
                        name="portfolio"
                        className="form-control form-control-lg glass-input"
                        placeholder="https://yourwebsite.com or portfolio link"
                        value={formData.portfolio}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="d-flex gap-3">
                      <button type="button" onClick={prevStep} className="btn btn-outline-success flex-fill">
                        ← Back
                      </button>
                      <button type="button" onClick={nextStep} className="btn-premium bg-gradient-secondary text-white flex-fill fw-bold">
                        Final Step →
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 4: Verification & Legal */}
                {step === 4 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-success">🔐 Verification & Legal</h5>
                    
                    {/* Verification Requirements */}
                    <div className="bg-light p-4 rounded-3 mb-4">
                      <h6 className="fw-bold text-dark mb-3">📋 Verification Requirements</h6>
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark">Business License Number</label>
                        <input
                          type="text"
                          name="businessLicense"
                          className="form-control glass-input"
                          placeholder="Your business license number (if applicable)"
                          value={formData.businessLicense}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-dark">Insurance Information</label>
                        <input
                          type="text"
                          name="insurance"
                          className="form-control glass-input"
                          placeholder="Liability insurance details"
                          value={formData.insurance}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="form-check mb-3">
                        <input
                          type="checkbox"
                          name="backgroundCheck"
                          className="form-check-input"
                          id="backgroundCheck"
                          checked={formData.backgroundCheck}
                          onChange={handleChange}
                        />
                        <label className="form-check-label small text-dark" htmlFor="backgroundCheck">
                          I consent to a background check for verification purposes
                        </label>
                      </div>
                    </div>

                    {/* Success Metrics */}
                    <div className="bg-success bg-opacity-10 p-4 rounded-3 mb-4">
                      <h6 className="fw-bold text-success mb-3">🎯 What You'll Get</h6>
                      <div className="row">
                        <div className="col-6 text-center mb-2">
                          <div className="text-success fw-bold">$5,000+</div>
                          <small className="text-muted">Avg. Monthly Revenue</small>
                        </div>
                        <div className="col-6 text-center mb-2">
                          <div className="text-success fw-bold">4.8★</div>
                          <small className="text-muted">Average Expert Rating</small>
                        </div>
                        <div className="col-6 text-center">
                          <div className="text-success fw-bold">50+</div>
                          <small className="text-muted">Projects per Month</small>
                        </div>
                        <div className="col-6 text-center">
                          <div className="text-success fw-bold">24h</div>
                          <small className="text-muted">Quick Approval</small>
                        </div>
                      </div>
                    </div>

                    {/* Legal Agreements */}
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          className="form-check-input"
                          id="expertAgreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          required
                        />
                        <label className="form-check-label small text-dark" htmlFor="expertAgreeTerms">
                          I agree to the Expert <a href="/expert-terms" className="text-success">Terms of Service</a>, <a href="/privacy" className="text-success">Privacy Policy</a>, and understand the verification process
                        </label>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="marketingEmails"
                          className="form-check-input"
                          id="expertMarketingEmails"
                          checked={formData.marketingEmails}
                          onChange={handleChange}
                        />
                        <label className="form-check-label small text-muted" htmlFor="expertMarketingEmails">
                          Send me business tips, new feature updates, and growth opportunities
                        </label>
                      </div>
                    </div>

                    {/* Final Buttons */}
                    <div className="d-flex gap-3 mb-4">
                      <button type="button" onClick={prevStep} className="btn btn-outline-success flex-fill">
                        ← Back
                      </button>
                      <button 
                        type="submit" 
                        className="btn-premium bg-gradient-secondary text-white flex-fill fw-bold py-3"
                        disabled={isLoading || !formData.agreeTerms}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Processing Application...
                          </>
                        ) : (
                          '🚀 Start Expert Journey'
                        )}
                      </button>
                    </div>

                    {/* Login Link */}
                    <div className="text-center">
                      <p className="text-muted small mb-0">
                        Already registered as an expert? 
                        <a href="/login" className="text-success text-decoration-none fw-semibold ms-1">
                          Sign in here
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const CustomerRegistrationForm = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', 
    phone: '', address: '', city: '', zipCode: '', 
    agreeTerms: false, marketingEmails: true
  });
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/register/customer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Customer registration successful:', data.user);
        toast.success(`Welcome to Expert Near, ${data.user.firstName}!`);
        navigate('/dashboard/customer');
      } else {
        console.error('Registration failed:', data.message);
        if (data.message.includes('already exists')) {
          toast.error('An account with this email already exists. Please use a different email or try logging in.');
        } else if (data.message.includes('password')) {
          toast.error('Password requirements not met. Please ensure it\'s at least 8 characters long.');
        } else if (data.message.includes('email')) {
          toast.error('Please provide a valid email address.');
        } else if (data.message.includes('phone')) {
          toast.error('Please provide a valid phone number.');
        } else {
          toast.error(data.message || 'Registration failed. Please check your information.');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error('Unable to connect to server. Please check your internet connection.');
      } else if (error.name === 'SyntaxError') {
        toast.error('Server returned invalid response. Please try again later.');
      } else {
        toast.error('Registration failed due to network error. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <div className="min-vh-100 bg-premium-gradient position-relative">
      {/* Background Elements */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{zIndex: -1}}>
        <div className="position-absolute" style={{top: '20%', left: '5%', width: '180px', height: '180px', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 10s ease-in-out infinite'}}></div>
        <div className="position-absolute" style={{top: '70%', right: '10%', width: '120px', height: '120px', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 12s ease-in-out infinite reverse'}}></div>
      </div>

      <div className="container-fluid px-4 py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            {/* Back Link */}
            <div className="mb-4">
              <a href="/" className="text-decoration-none d-flex align-items-center text-muted hover-premium">
                <svg width="20" height="20" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Expert Near
              </a>
            </div>

            {/* Registration Card */}
            <div className="glass-card-premium p-4 p-md-5 shadow-premium">
              {/* Header */}
              <div className="text-center mb-4">
                <div className="bg-gradient-primary-premium rounded-4 d-flex align-items-center justify-content-center shadow-premium mx-auto mb-3" style={{width: '64px', height: '64px'}}>
                  <span className="text-white fw-bold fs-3">EN</span>
                </div>
                <h1 className="heading-premium text-dark mb-2">Customer Registration</h1>
                <p className="text-muted">Create your account to find trusted local professionals</p>
                
                {/* Progress Steps */}
                <div className="d-flex justify-content-center align-items-center mb-4 mt-4">
                  <div className={`rounded-circle d-flex align-items-center justify-content-center me-3 ${step >= 1 ? 'bg-gradient-primary-premium text-white' : 'bg-light text-muted'}`} style={{width: '32px', height: '32px'}}>
                    {step > 1 ? '✓' : '1'}
                  </div>
                  <div className={`flex-fill ${step > 1 ? 'bg-primary' : 'bg-light'}`} style={{height: '2px'}}></div>
                  <div className={`rounded-circle d-flex align-items-center justify-content-center mx-3 ${step >= 2 ? 'bg-gradient-primary-premium text-white' : 'bg-light text-muted'}`} style={{width: '32px', height: '32px'}}>
                    {step > 2 ? '✓' : '2'}
                  </div>
                  <div className={`flex-fill ${step > 2 ? 'bg-primary' : 'bg-light'}`} style={{height: '2px'}}></div>
                  <div className={`rounded-circle d-flex align-items-center justify-content-center ms-3 ${step >= 3 ? 'bg-gradient-primary-premium text-white' : 'bg-light text-muted'}`} style={{width: '32px', height: '32px'}}>
                    3
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Step 1: Basic Information */}
                {step === 1 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-dark">Personal Information</h5>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          className="form-control form-control-lg glass-input"
                          placeholder="Enter first name"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-semibold text-dark">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          className="form-control form-control-lg glass-input"
                          placeholder="Enter last name"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        className="form-control form-control-lg glass-input"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-control form-control-lg glass-input"
                        placeholder="+1 (555) 123-4567"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <button type="button" onClick={nextStep} className="btn-premium bg-gradient-primary-premium text-white w-100 fw-bold">
                      Continue →
                    </button>
                  </div>
                )}

                {/* Step 2: Security & Location */}
                {step === 2 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-dark">Security & Location</h5>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Password</label>
                      <input
                        type="password"
                        name="password"
                        className="form-control form-control-lg glass-input"
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <div className="small text-muted mt-1">Must be at least 8 characters with numbers and symbols</div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Confirm Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        className="form-control form-control-lg glass-input"
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">Address</label>
                      <input
                        type="text"
                        name="address"
                        className="form-control form-control-lg glass-input"
                        placeholder="Street address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="row mb-4">
                      <div className="col-md-8">
                        <label className="form-label fw-semibold text-dark">City</label>
                        <input
                          type="text"
                          name="city"
                          className="form-control form-control-lg glass-input"
                          placeholder="City"
                          value={formData.city}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-semibold text-dark">ZIP Code</label>
                        <input
                          type="text"
                          name="zipCode"
                          className="form-control form-control-lg glass-input"
                          placeholder="12345"
                          value={formData.zipCode}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="d-flex gap-3">
                      <button type="button" onClick={prevStep} className="btn btn-outline-primary flex-fill">
                        ← Back
                      </button>
                      <button type="button" onClick={nextStep} className="btn-premium bg-gradient-primary-premium text-white flex-fill fw-bold">
                        Continue →
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Preferences & Final */}
                {step === 3 && (
                  <div>
                    <h5 className="fw-bold mb-4 text-dark">Preferences & Agreements</h5>
                    
                    {/* Service Interests */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">I'm interested in:</label>
                      <div className="row">
                        {['Home Services', 'Professional Services', 'Creative Services', 'Tech Support'].map(service => (
                          <div key={service} className="col-6 mb-2">
                            <div className="form-check">
                              <input className="form-check-input" type="checkbox" id={service} />
                              <label className="form-check-label small text-muted" htmlFor={service}>
                                {service}
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Agreements */}
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          className="form-check-input"
                          id="agreeTerms"
                          checked={formData.agreeTerms}
                          onChange={handleChange}
                          required
                        />
                        <label className="form-check-label small text-dark" htmlFor="agreeTerms">
                          I agree to the <a href="/terms" className="text-primary">Terms of Service</a> and <a href="/privacy" className="text-primary">Privacy Policy</a>
                        </label>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="marketingEmails"
                          className="form-check-input"
                          id="marketingEmails"
                          checked={formData.marketingEmails}
                          onChange={handleChange}
                        />
                        <label className="form-check-label small text-muted" htmlFor="marketingEmails">
                          Send me updates about new services and special offers
                        </label>
                      </div>
                    </div>

                    {/* Final Buttons */}
                    <div className="d-flex gap-3 mb-4">
                      <button type="button" onClick={prevStep} className="btn btn-outline-primary flex-fill">
                        ← Back
                      </button>
                      <button 
                        type="submit" 
                        className="btn-premium bg-gradient-primary-premium text-white flex-fill fw-bold"
                        disabled={isLoading || !formData.agreeTerms}
                      >
                        {isLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Creating Account...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </button>
                    </div>

                    {/* Login Link */}
                    <div className="text-center">
                      <p className="text-muted small mb-0">
                        Already have an account? 
                        <a href="/login" className="text-primary text-decoration-none fw-semibold ms-1">
                          Sign in here
                        </a>
                      </p>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const AdminAuth = () => {
  const [formData, setFormData] = useState({ 
    username: '', password: '', twoFactorCode: '', rememberDevice: false 
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showTwoFactor, setShowTwoFactor] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('Admin login successful:', data.user);
        // TODO: Redirect to admin dashboard
      } else if (data.requireTwoFactor) {
        setShowTwoFactor(true);
      } else {
        console.error('Admin login failed:', data.message);
      }
    } catch (error) {
      console.error('Admin login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-premium-gradient position-relative">
      {/* Dark Background with Security Theme */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{
        zIndex: -1,
        background: 'linear-gradient(135deg, rgba(220,53,69,0.1) 0%, rgba(108,117,125,0.1) 100%)'
      }}>
        <div className="position-absolute" style={{top: '20%', left: '8%', width: '120px', height: '120px', background: 'radial-gradient(circle, rgba(220,53,69,0.15) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 15s ease-in-out infinite'}}></div>
        <div className="position-absolute" style={{top: '65%', right: '12%', width: '80px', height: '80px', background: 'radial-gradient(circle, rgba(108,117,125,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 12s ease-in-out infinite reverse'}}></div>
      </div>

      <div className="container-fluid px-4 py-5">
        <div className="row justify-content-center align-items-center min-vh-100">
          <div className="col-12 col-md-5 col-lg-4">
            {/* Back Link */}
            <div className="mb-4">
              <a href="/" className="text-decoration-none d-flex align-items-center text-muted hover-premium">
                <svg width="20" height="20" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Expert Near
              </a>
            </div>

            {/* Admin Login Card */}
            <div className="glass-card-premium p-4 p-md-5 shadow-premium">
              {/* Security Warning */}
              <div className="bg-danger bg-opacity-10 border border-danger border-opacity-25 p-3 rounded-3 mb-4">
                <div className="d-flex align-items-center text-danger">
                  <svg width="20" height="20" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 12.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <small className="fw-semibold">Secure Admin Access</small>
                </div>
                <small className="text-danger d-block mt-1">
                  This is a restricted area. All access attempts are logged and monitored.
                </small>
              </div>

              {/* Header */}
              <div className="text-center mb-4">
                <div className="bg-danger rounded-4 d-flex align-items-center justify-content-center shadow-premium mx-auto mb-3" style={{width: '64px', height: '64px'}}>
                  <svg width="32" height="32" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h1 className="heading-premium text-dark mb-2">Admin Login</h1>
                <p className="text-muted">
                  {showTwoFactor ? 'Enter your 2FA authentication code' : 'Secure administrative portal'}
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {!showTwoFactor ? (
                  <div>
                    {/* Admin Username */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">Admin Username</label>
                      <div className="position-relative">
                        <input
                          type="text"
                          name="username"
                          className="form-control form-control-lg glass-input"
                          placeholder="Administrator username"
                          value={formData.username}
                          onChange={handleChange}
                          required
                          autoComplete="username"
                        />
                        <div className="position-absolute top-50 end-0 translate-middle-y me-3">
                          <svg width="20" height="20" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Admin Password */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">Admin Password</label>
                      <div className="position-relative">
                        <input
                          type="password"
                          name="password"
                          className="form-control form-control-lg glass-input"
                          placeholder="Administrator password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          autoComplete="current-password"
                        />
                        <div className="position-absolute top-50 end-0 translate-middle-y me-3">
                          <svg width="20" height="20" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    {/* Two-Factor Authentication */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">2FA Verification Code</label>
                      <div className="position-relative">
                        <input
                          type="text"
                          name="twoFactorCode"
                          className="form-control form-control-lg glass-input text-center"
                          placeholder="000000"
                          value={formData.twoFactorCode}
                          onChange={handleChange}
                          maxLength={6}
                          required
                          style={{letterSpacing: '0.2em', fontSize: '1.2rem'}}
                        />
                        <div className="position-absolute top-50 end-0 translate-middle-y me-3">
                          <svg width="20" height="20" className="text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                      </div>
                      <div className="small text-muted mt-1 text-center">
                        Enter the 6-digit code from your authenticator app
                      </div>
                    </div>
                    
                    {/* Backup Options */}
                    <div className="text-center mb-4">
                      <button type="button" className="btn btn-link btn-sm text-muted">
                        Use backup code instead
                      </button>
                    </div>
                  </div>
                )}

                {/* Remember Device */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      name="rememberDevice"
                      className="form-check-input"
                      id="rememberDevice"
                      checked={formData.rememberDevice}
                      onChange={handleChange}
                    />
                    <label className="form-check-label small text-muted" htmlFor="rememberDevice">
                      Trust this device
                    </label>
                  </div>
                  {!showTwoFactor && (
                    <a href="/admin-recovery" className="small text-danger text-decoration-none">
                      Account recovery
                    </a>
                  )}
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" 
                  className="btn btn-danger w-100 fw-bold mb-4 py-3"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      {showTwoFactor ? 'Verifying...' : 'Authenticating...'}
                    </>
                  ) : (
                    showTwoFactor ? '🔐 Verify & Access' : '🔑 Authenticate'
                  )}
                </button>

                {/* Security Notice */}
                <div className="bg-dark bg-opacity-5 p-3 rounded-3">
                  <div className="small text-muted text-center">
                    <div className="d-flex align-items-center justify-content-center mb-1">
                      <svg width="16" height="16" className="me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <strong>Security Notice</strong>
                    </div>
                    <div>
                      All administrative actions are logged with IP addresses and timestamps for security auditing.
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  console.log('App component loading...');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    console.log('App useEffect running...');
    // Temporarily disable auth check
    setIsAuthenticated(false);
  }, []);

  console.log('App rendering with isAuthenticated:', isAuthenticated);

  const handleSuccess = (msg: string) => {
    setMessage(msg);
    setError('');
    setIsAuthenticated(true);
  };

  const handleError = (err: string) => {
    setError(err);
    setMessage('');
  };

  // Premium Landing Page Component
  const LandingPage = () => {
    const navigate = useNavigate();
    
    const handleServiceClick = (categoryId: string) => {
      navigate(`/services/${categoryId}`);
    };
    
    return (
    <div className="min-vh-100 bg-premium-gradient position-relative">
      {/* Animated Background Elements */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{zIndex: -1}}>
        <div className="position-absolute" style={{top: '10%', left: '10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 8s ease-in-out infinite'}}></div>
        <div className="position-absolute" style={{top: '60%', right: '10%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 10s ease-in-out infinite reverse'}}></div>
        <div className="position-absolute" style={{bottom: '20%', left: '20%', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)', borderRadius: '50%', animation: 'floatAnimation 12s ease-in-out infinite'}}></div>
      </div>
      
      {/* Hero Section */}
      <div className="position-relative overflow-hidden">
        {/* Premium Header */}
        <header className="position-relative py-3" style={{zIndex: 100}}>
          <div className="container-fluid px-4">
            <nav className="glass-card-premium d-flex justify-content-between align-items-center px-4 py-3">
              <ExpertNearLogo 
                size={56} 
                variant="default" 
                showText={true} 
                animated={true} 
                className="hover-premium"
              />
              <div className="d-none d-md-flex align-items-center gap-4">
                <a href="#services" className="text-decoration-none fw-medium hover-premium px-3 py-2 rounded-3 text-muted">Services</a>
                <a href="#how-it-works" className="text-decoration-none fw-medium hover-premium px-3 py-2 rounded-3 text-muted">How it Works</a>
                <a href="#about" className="text-decoration-none fw-medium hover-premium px-3 py-2 rounded-3 text-muted">About</a>
                <div className="btn-premium bg-gradient-primary-premium text-white px-4 py-2 rounded-3 hover-gradient">
                  Get Started
                </div>
              </div>
            </nav>
          </div>
        </header>

        {/* Premium Hero Content */}
        <div className="container-fluid px-4 py-5">
          <div className="row align-items-center" style={{minHeight: '80vh'}}>
            {/* Left Side - Content */}
            <div className="col-12 col-lg-6 pe-lg-5">
              <div className="position-relative" style={{zIndex: 10}}>
                <div className="mb-4 d-flex flex-column align-items-start gap-3">
                  <ExpertNearLogo 
                    size={80} 
                    variant="default" 
                    showText={false} 
                    animated={true}
                    className="mb-2"
                  />
                  <span className="bg-gradient-gold text-white px-4 py-2 rounded-pill fw-semibold shadow-premium">
                    🏆 #1 Professional Services Platform
                  </span>
                </div>
                
                <h1 className="display-premium text-dark mb-4" style={{
                  fontSize: 'clamp(3rem, 8vw, 6rem)',
                  fontWeight: '900',
                  lineHeight: '1.1',
                  letterSpacing: '-0.02em'
                }}>
                  Elite Local
                  <br />
                  <span className="text-gradient-premium">Professionals</span>
                </h1>
                
                <p className="lead mb-5" style={{
                  fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                  color: 'var(--neutral-600)',
                  lineHeight: '1.7',
                  maxWidth: '500px'
                }}>
                  Connect with verified experts for all your home and business needs. 
                  Premium quality, guaranteed results, available 24/7.
                </p>

                <div className="d-flex flex-column flex-sm-row gap-3 mb-5">
                  <button 
                    onClick={() => navigate('/services')}
                    className="btn-premium bg-gradient-primary-premium text-white px-5 py-3 hover-gradient shadow-premium"
                    style={{fontSize: '1.1rem', fontWeight: '600'}}
                  >
                    🚀 Explore Services
                  </button>
                  <button 
                    onClick={() => navigate('/register/expert')}
                    className="btn-premium bg-white text-dark px-5 py-3 hover-premium shadow"
                    style={{fontSize: '1.1rem', fontWeight: '600', border: '2px solid var(--neutral-200)'}}
                  >
                    💼 Become an Expert
                  </button>
                </div>

                {/* Trust Indicators */}
                <div className="row g-3">
                  <div className="col-4 text-center">
                    <div className="fw-bold text-primary fs-4">20+</div>
                    <div className="small text-muted">Service Types</div>
                  </div>
                  <div className="col-4 text-center">
                    <div className="fw-bold text-success fs-4">4.9★</div>
                    <div className="small text-muted">Avg Rating</div>
                  </div>
                  <div className="col-4 text-center">
                    <div className="fw-bold text-warning fs-4">24/7</div>
                    <div className="small text-muted">Support</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Hero Image */}
            <div className="col-12 col-lg-6 mt-5 mt-lg-0">
              <div className="position-relative">
                {/* Background decorative elements */}
                <div className="position-absolute" style={{
                  top: '-10%',
                  right: '-5%',
                  width: '120%',
                  height: '120%',
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.08))',
                  borderRadius: '3rem',
                  transform: 'rotate(3deg)',
                  zIndex: 1
                }}></div>
                
                {/* Main hero image */}
                <div className="position-relative hover-premium" style={{zIndex: 2}}>
                  <img 
                    src="/cortoon_cover_photo.png" 
                    alt="Cartoon illustration of professional home services - plumbing, construction, cleaning, and electrical work"
                    className="w-100 h-auto shadow-premium rounded-4"
                    style={{
                      borderRadius: '2rem',
                      boxShadow: '0 30px 80px rgba(0, 0, 0, 0.15)',
                      transform: 'perspective(1000px) rotateY(-5deg)',
                      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                    onMouseEnter={(e) => {
                      const target = e.target as HTMLElement;
                      target.style.transform = 'perspective(1000px) rotateY(0deg) scale(1.02)';
                      target.style.boxShadow = '0 40px 100px rgba(0, 0, 0, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      const target = e.target as HTMLElement;
                      target.style.transform = 'perspective(1000px) rotateY(-5deg) scale(1)';
                      target.style.boxShadow = '0 30px 80px rgba(0, 0, 0, 0.15)';
                    }}
                  />
                  
                  {/* Floating service badges */}
                  {/* <div className="position-absolute" style={{
                    top: '15%',
                    left: '-8%',
                    zIndex: 3
                  }}>
                    <div className="glass-card-premium p-3 text-center float-animation" style={{
                      background: 'rgba(59, 130, 246, 0.9)',
                      color: 'white',
                      borderRadius: '1rem',
                      minWidth: '120px',
                      animation: 'floatAnimation 6s ease-in-out infinite'
                    }}>
                      <div className="fw-bold">🔧</div>
                      <div className="small fw-medium">Home Repair</div>
                    </div>
                  </div>

                  <div className="position-absolute" style={{
                    bottom: '20%',
                    right: '-5%',
                    zIndex: 3
                  }}>
                    <div className="glass-card-premium p-3 text-center float-animation" style={{
                      background: 'rgba(16, 185, 129, 0.9)',
                      color: 'white',
                      borderRadius: '1rem',
                      minWidth: '120px',
                      animation: 'floatAnimation 8s ease-in-out infinite reverse'
                    }}>
                      <div className="fw-bold">⚡</div>
                      <div className="small fw-medium">Quick Service</div>
                    </div>
                  </div>

                  <div className="position-absolute" style={{
                    top: '60%',
                    left: '-5%',
                    zIndex: 3
                  }}>
                    <div className="glass-card-premium p-3 text-center float-animation" style={{
                      background: 'rgba(245, 158, 11, 0.9)',
                      color: 'white',
                      borderRadius: '1rem',
                      minWidth: '120px',
                      animation: 'floatAnimation 10s ease-in-out infinite'
                    }}>
                      <div className="fw-bold">🏆</div>
                      <div className="small fw-medium">Top Rated</div>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Premium Role Selection Section */}
      <div className="py-5 position-relative overflow-hidden" style={{background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(248,250,252,0.95))'}}>
        <div className="container position-relative" style={{zIndex: 10}}>
          <div className="text-center mb-5">
            <div className="bg-gradient-gold text-white px-4 py-2 rounded-pill mb-3 d-inline-block">
              💼 Join Elite Network
            </div>
            <h2 className="display-4 heading-premium text-dark mb-4">Choose Your Path</h2>
            <p className="lead mx-auto" style={{maxWidth: '600px', color: 'var(--neutral-600)'}}>
              Join thousands of successful professionals and satisfied clients in our premium ecosystem
            </p>
          </div>

          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
              gap: '2.5rem',
              maxWidth: '1100px',
              margin: '0 auto',
              padding: '0 1rem'
            }}
          >
            <div>
              <div className="card-premium hover-premium position-relative overflow-hidden h-100">
                {/* Customer Card */}
                <div className="position-absolute top-0 end-0 m-3" style={{zIndex: 20}}>
                  <div className="bg-gradient-gold text-white px-2 py-1 small fw-semibold rounded-pill">
                    ✨ PREMIUM
                  </div>
                </div>

                <div className="bg-gradient-primary-premium p-4 text-white position-relative overflow-hidden">
                  {/* Background Pattern */}
                  <div className="position-absolute top-0 end-0" style={{width: '100px', height: '100px', opacity: '0.1'}}>
                    <div className="float-animation" style={{transform: 'rotate(12deg)', fontSize: '5rem'}}>👤</div>
                  </div>
                  
                  {/* Glassmorphism overlay */}
                  <div className="position-absolute top-0 start-0 w-100 h-100" style={{background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(2px)'}}></div>
                  
                  <div className="position-relative" style={{zIndex: 10}}>
                    <div className="fs-1 mb-3 shadow-glow">👤</div>
                    <h4 className="heading-premium mb-2 fs-4">I need a service</h4>
                    <p className="mb-0 fw-medium" style={{opacity: '0.9'}}>Book trusted professionals</p>
                    <div className="mt-2 small" style={{opacity: '0.75'}}>🎯 98% Success Rate</div>
                  </div>
                </div>

                <div className="p-4">
                  <p className="mb-3 small" style={{color: 'var(--neutral-600)', lineHeight: '1.5'}}>Find and hire verified experts for all your service needs</p>
                  
                  <div className="mb-3">
                    {["Book instantly", "Track progress", "Secure payments"].map((feature, idx) => (
                      <div key={idx} className="d-flex align-items-center mb-2">
                        <div className="rounded-circle bg-gradient-primary-premium d-flex align-items-center justify-content-center me-2 shadow-soft" style={{width: '20px', height: '20px'}}>
                          <svg width="10" height="10" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="small fw-semibold" style={{color: 'var(--neutral-700)'}}>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex flex-column gap-3 mb-3">
                    <button 
                      className="btn-premium bg-gradient-primary-premium text-white w-100 fw-bold hover-gradient shadow-premium py-2"
                      onClick={() => window.location.href = '/register/customer'}
                    >
                      Start Elite Journey
                    </button>
                    <button 
                      className="btn-premium bg-white text-primary border border-primary w-100 fw-semibold py-2"
                      onClick={() => window.location.href = '/login'}
                    >
                      Already have account? Login
                    </button>
                  </div>
                  
                  <div className="text-center">
                    <div className="small text-muted">⭐ Verified • 🛡️ Secured • 💎 Premium</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="card-premium hover-premium position-relative overflow-hidden h-100">
                {/* Expert Card */}
                <div className="position-absolute top-0 end-0 m-3" style={{zIndex: 20}}>
                  <div className="bg-gradient-gold text-white px-2 py-1 small fw-semibold rounded-pill">
                    ✨ PREMIUM
                  </div>
                </div>

                <div className="bg-gradient-secondary-premium text-white p-4 position-relative overflow-hidden">
                  {/* Background Pattern */}
                  <div className="position-absolute top-0 end-0" style={{width: '100px', height: '100px', opacity: '0.1'}}>
                    <div className="float-animation" style={{transform: 'rotate(12deg)', fontSize: '5rem'}}>👨‍🔧</div>
                  </div>
                  
                  {/* Glassmorphism overlay */}
                  <div className="position-absolute top-0 start-0 w-100 h-100" style={{background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(2px)'}}></div>
                  
                  <div className="position-relative" style={{zIndex: 10}}>
                    <div className="fs-1 mb-3 shadow-glow">👨‍🔧</div>
                    <h4 className="heading-premium mb-2 fs-4">I'm a professional</h4>
                    <p className="mb-0 fw-medium" style={{opacity: '0.9'}}>Grow your business</p>
                    <div className="mt-2 small" style={{opacity: '0.75'}}>💰 $5K+ Avg. Monthly</div>
                  </div>
                </div>

                <div className="p-4">
                  <p className="mb-3 small" style={{color: 'var(--neutral-600)', lineHeight: '1.5'}}>Join our platform and connect with customers who need your skills</p>
                  
                  <div className="mb-3">
                    {["Flexible schedule", "Secure payments", "Build reputation"].map((feature, idx) => (
                      <div key={idx} className="d-flex align-items-center mb-2">
                        <div className="rounded-circle bg-gradient-secondary-premium d-flex align-items-center justify-content-center me-2 shadow-soft" style={{width: '20px', height: '20px'}}>
                          <svg width="10" height="10" className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="small fw-semibold" style={{color: 'var(--neutral-700)'}}>{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex flex-column gap-3 mb-3">
                    <button 
                      className="btn-premium bg-gradient-secondary-premium text-white w-100 fw-bold hover-gradient shadow-premium py-2"
                      onClick={() => window.location.href = '/register/expert'}
                    >
                      Start Elite Journey
                    </button>
                    <button 
                      className="btn-premium bg-white text-success border border-success w-100 fw-semibold py-2"
                      onClick={() => window.location.href = '/login'}
                    >
                      Already have account? Login
                    </button>
                  </div>
                  
                  <div className="text-center">
                    <div className="small text-muted">⭐ Verified • 🛡️ Secured • 💎 Premium</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section Continued */}
      <div className="position-relative overflow-hidden">
        <div className="position-relative py-5" style={{zIndex: 50, marginTop: '2rem'}}>
          <div className="container text-center">
            {/* Premium Service Categories */}
            <div 
              className="mb-5 mt-5"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.5rem',
                maxWidth: '1200px',
                margin: '0 auto',
                padding: '0 1rem'
              }}
            >
              {[
                { 
                  icon: "🏠", 
                  title: "Premium Home", 
                  description: "Elite cleaning, luxury installations", 
                  color: "primary-premium", 
                  metrics: "4.9⭐ • 2K+ jobs",
                  price: "From $200",
                  categoryId: "premium-home"
                },
                { 
                  icon: "⚡", 
                  title: "Instant Pro", 
                  description: "Emergency repairs, same-day service", 
                  color: "purple-premium", 
                  metrics: "4.8⭐ • 1.5K+ fixes",
                  price: "From $150",
                  categoryId: "instant-pro"
                },
                { 
                  icon: "📊", 
                  title: "Strategic Consulting", 
                  description: "Business strategy and growth consulting", 
                  color: "secondary-premium", 
                  metrics: "5.0⭐ • 800+ clients",
                  price: "From $300",
                  categoryId: "strategic-consulting"
                },
                { 
                  icon: "🔍", 
                  title: "Technical Audits", 
                  description: "Security audits, code reviews, compliance", 
                  color: "info", 
                  metrics: "4.9⭐ • 500+ audits",
                  price: "From $400",
                  categoryId: "technical-audits"
                },
                { 
                  icon: "💎", 
                  title: "Digital Elite", 
                  description: "AI automation, premium tech support", 
                  color: "gold", 
                  metrics: "4.9⭐ • 1.2K+ projects",
                  price: "From $250",
                  categoryId: "digital-elite"
                }
              ].map((service, index) => (
                <div key={index}>
                  <div 
                    className="card-premium hover-premium position-relative overflow-hidden cursor-pointer" 
                    style={{height: '280px'}}
                    onClick={() => handleServiceClick(service.categoryId)}
                  >
                    <div className="position-absolute top-0 end-0 m-2">
                      <div className="bg-success text-white rounded-pill px-2 py-1 small">POPULAR</div>
                    </div>
                    <div className="text-center p-3">
                      <div className={`bg-gradient-${service.color} rounded-4 d-flex align-items-center justify-content-center shadow-premium mx-auto mb-2 float-animation`} style={{width: '50px', height: '50px'}}>
                        <span className="fs-4">{service.icon}</span>
                      </div>
                      <h6 className="heading-premium text-dark mb-2">{service.title}</h6>
                      <p className="text-muted small mb-2">{service.description}</p>
                      <div className="small text-warning mb-2">{service.metrics}</div>
                      <div className="fw-semibold text-primary mb-2">{service.price}</div>
                      <button 
                        className="btn-premium bg-gradient-primary-premium text-white px-3 py-1 rounded-pill small hover-gradient"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleServiceClick(service.categoryId);
                        }}
                      >
                        Explore
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Premium Stats Section */}
            <div className="mt-5 pt-5 border-top border-2 border-primary border-opacity-10">
              <h3 className="heading-premium text-center mb-4">Platform Performance</h3>
              <div 
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '2rem',
                  maxWidth: '1000px',
                  margin: '0 auto',
                  padding: '0 1rem'
                }}
              >
                {[
                  { number: "50K+", label: "Active Users", growth: "+127%" },
                  { number: "$2.5M+", label: "GMV Generated", growth: "+340%" },
                  { number: "4.9⭐", label: "Average Rating", growth: "Industry Leading" },
                  { number: "<24h", label: "Avg. Response", growth: "98% Same Day" }
                ].map((stat, index) => (
                  <div key={index} className="text-center">
                  <div className="glass-card p-4 hover-premium">
                    <div className="display-6 fw-bold text-gradient-premium mb-2">{stat.number}</div>
                    <div className="fw-semibold text-dark mb-1">{stat.label}</div>
                    <div className="small text-success">{stat.growth}</div>
                  </div>
                </div>
              ))}
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Features Section */}
      <div className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold text-dark mb-4">Why Choose Expert Near?</h2>
            <p className="lead text-muted mx-auto" style={{maxWidth: '500px'}}>
              We make connecting with local professionals simple, safe, and reliable
            </p>
          </div>

          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem',
              maxWidth: '1200px',
              margin: '0 auto',
              padding: '0 1rem'
            }}
          >
            {[
              { icon: "⚡", title: "Instant Booking", description: "Book services in seconds with our easy-to-use platform" },
              { icon: "🔍", title: "Verified Experts", description: "All professionals are background-checked and verified" },
              { icon: "💰", title: "Fair Pricing", description: "Transparent pricing with no hidden charges" },
              { icon: "📍", title: "Local Service", description: "Connect with nearby professionals in your area" }
            ].map((feature, index) => (
              <div key={index}>
                <div className="card-premium h-100 text-center">
                  <div className="p-4">
                    <div className="fs-1 mb-4">{feature.icon}</div>
                    <h5 className="fw-bold text-dark mb-3">{feature.title}</h5>
                    <p className="text-muted">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark text-white py-5">
        <div className="container text-center">
          <div className="d-flex align-items-center justify-content-center mb-4">
            <div className="bg-gradient-primary-premium rounded-2 d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
              <span className="text-white fw-bold">EN</span>
            </div>
            <span className="fw-bold mb-0 fs-5">Expert Near</span>
          </div>
          <p className="text-muted mb-4">
            Connecting communities with trusted local professionals since 2024
          </p>
          <div className="d-flex justify-content-center gap-4 small">
            <a href="#privacy" className="text-muted text-decoration-none">Privacy Policy</a>
            <a href="#terms" className="text-muted text-decoration-none">Terms of Service</a>
            <a href="#contact" className="text-muted text-decoration-none">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
  };

  console.log('About to return Router...');
  
  return (
    <Router>
      <div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: 'white',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: 'white',
              },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register/expert" element={<ExpertRegistrationForm />} />
          <Route path="/register/customer" element={<CustomerRegistrationForm />} />
          <Route path="/services" element={<ServicesOverview />} />
          <Route path="/services/:categoryId" element={<ServiceExploration />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/:serviceId" element={<Booking />} />
          <Route path="/dashboard/customer" element={<CustomerDashboard />} />
          <Route path="/dashboard/expert" element={<ExpertDashboard />} />
          <Route path="/admin" element={<AdminAuth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
