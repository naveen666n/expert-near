import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSimpleAuth } from '../context/SimpleAuthContext';
import LocationSelector from '../components/LocationSelector';

type UserRole = 'expert' | 'customer' | 'admin';
type RegistrationStep = 'role' | 'contact' | 'otp' | 'details';

interface BaseFormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  role: UserRole;
}

interface ExpertFormData extends BaseFormData {
  expertise: string;
  experience: string;
  hourlyRate: string;
  bio: string;
  stateId?: string;
  stateName?: string;
  districtId?: string;
  districtName?: string;
  availability: string;
  certifications: string;
}

interface CustomerFormData extends BaseFormData {
  stateId?: string;
  stateName?: string;
  districtId?: string;
  districtName?: string;
  preferences: string;
}

interface AdminFormData extends BaseFormData {
  department: string;
  adminLevel: string;
  employeeId: string;
}

// Expert Form Component
const ExpertForm: React.FC<{
  formData: any;
  error: string | null;
  isLoading: boolean;
  onFormDataChange: (field: string, value: string) => void;
  onCompleteRegistration: (e: React.FormEvent) => void;
  onBack: () => void;
}> = ({ formData, error, isLoading, onFormDataChange, onCompleteRegistration, onBack }) => (
  <div>
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
      <Link to="/" className="logo">Expert Near</Link>
      <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
        Complete Your Expert Profile
      </h2>
      <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
        Tell us about your expertise
      </p>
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

    <form onSubmit={onCompleteRegistration}>
      {/* Personal Information */}
      <div style={{ 
        backgroundColor: '#f9fafb', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Personal Information
        </h3>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              First Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={(e) => onFormDataChange('firstName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Last Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={(e) => onFormDataChange('lastName', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Phone Number *
          </label>
          <input
            type="tel"
            required
            className="form-input"
            placeholder="e.g., +919876543210"
            value={formData.phone}
            onChange={(e) => onFormDataChange('phone', e.target.value)}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            We'll use this for service coordination
          </small>
        </div>

        <div className="form-group">
          <LocationSelector
            onLocationChange={(location) => {
              onFormDataChange('stateId', location.stateId || '');
              onFormDataChange('stateName', location.stateName || '');
              onFormDataChange('districtId', location.districtId || '');
              onFormDataChange('districtName', location.districtName || '');
            }}
            initialStateId={formData.stateId}
            initialDistrictId={formData.districtId}
            required
          />
        </div>
      </div>

      {/* Professional Information */}
      <div style={{ 
        backgroundColor: '#f0f9ff', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Professional Information
        </h3>
        
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Area of Expertise *
          </label>
          <select
            required
            className="form-input"
            value={formData.expertise || ''}
            onChange={(e) => onFormDataChange('expertise', e.target.value)}
          >
            <option value="">Select your expertise</option>
            <option value="plumbing">Plumbing & Pipes</option>
            <option value="electrical">Electrical & Wiring</option>
            <option value="cleaning">Home Cleaning Services</option>
            <option value="gardening">Gardening & Landscaping</option>
            <option value="painting">Painting & Decoration</option>
            <option value="carpentry">Carpentry & Woodwork</option>
            <option value="appliance_repair">Appliance Repair</option>
            <option value="tutoring">Academic Tutoring</option>
            <option value="fitness">Fitness & Personal Training</option>
            <option value="photography">Photography & Videography</option>
            <option value="beauty">Beauty & Wellness</option>
            <option value="automotive">Automotive Services</option>
            <option value="other">Other Services</option>
          </select>
        </div>

        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Years of Experience *
            </label>
            <select
              required
              className="form-input"
              value={formData.experience || ''}
              onChange={(e) => onFormDataChange('experience', e.target.value)}
            >
              <option value="">Select experience level</option>
              <option value="1-2">1-2 years</option>
              <option value="3-5">3-5 years</option>
              <option value="6-10">6-10 years</option>
              <option value="10+">10+ years</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Hourly Rate (₹) *
            </label>
            <input
              type="number"
              required
              className="form-input"
              placeholder="e.g., 500"
              min="100"
              max="10000"
              value={formData.hourlyRate || ''}
              onChange={(e) => onFormDataChange('hourlyRate', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Availability *
          </label>
          <select
            required
            className="form-input"
            value={formData.availability || ''}
            onChange={(e) => onFormDataChange('availability', e.target.value)}
          >
            <option value="">Select your availability</option>
            <option value="weekdays">Weekdays (Mon-Fri)</option>
            <option value="weekends">Weekends (Sat-Sun)</option>
            <option value="flexible">Flexible schedule</option>
            <option value="emergency">Emergency services 24/7</option>
          </select>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Certifications & Qualifications
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Licensed Electrician, MBA, Certified Trainer"
            value={formData.certifications || ''}
            onChange={(e) => onFormDataChange('certifications', e.target.value)}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            List any relevant certifications or qualifications (optional)
          </small>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Professional Bio *
          </label>
          <textarea
            required
            className="form-input"
            rows={4}
            placeholder="Describe your experience, achievements, and what makes you stand out as an expert..."
            value={formData.bio || ''}
            onChange={(e) => onFormDataChange('bio', e.target.value)}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onBack}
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
          {isLoading ? 'Creating Account...' : 'Complete Registration'}
        </button>
      </div>
    </form>
  </div>
);

// Admin Form Component
const AdminForm: React.FC<{
  formData: any;
  error: string | null;
  isLoading: boolean;
  onFormDataChange: (field: string, value: string) => void;
  onCompleteRegistration: (e: React.FormEvent) => void;
  onBack: () => void;
}> = ({ formData, error, isLoading, onFormDataChange, onCompleteRegistration, onBack }) => (
  <div>
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
      <Link to="/" className="logo">Expert Near</Link>
      <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
        Complete Your Administrator Profile
      </h2>
      <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
        Set up your administrative access
      </p>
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

    <form onSubmit={onCompleteRegistration}>
      {/* Personal Information */}
      <div style={{ 
        backgroundColor: '#f9fafb', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Personal Information
        </h3>
        
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              First Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={(e) => onFormDataChange('firstName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Last Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={(e) => onFormDataChange('lastName', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Phone Number *
          </label>
          <input
            type="tel"
            required
            className="form-input"
            placeholder="e.g., +919876543210"
            value={formData.phone}
            onChange={(e) => onFormDataChange('phone', e.target.value)}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            For administrative notifications
          </small>
        </div>
      </div>

      {/* Administrative Information */}
      <div style={{ 
        backgroundColor: '#fef3c7', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Administrative Details
        </h3>
        
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Department *
            </label>
            <select
              required
              className="form-input"
              value={formData.department || ''}
              onChange={(e) => onFormDataChange('department', e.target.value)}
            >
              <option value="">Select department</option>
              <option value="operations">Operations</option>
              <option value="customer_service">Customer Service</option>
              <option value="technical">Technical Support</option>
              <option value="finance">Finance</option>
              <option value="marketing">Marketing</option>
              <option value="management">Management</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Admin Level *
            </label>
            <select
              required
              className="form-input"
              value={formData.adminLevel || ''}
              onChange={(e) => onFormDataChange('adminLevel', e.target.value)}
            >
              <option value="">Select level</option>
              <option value="junior">Junior Admin</option>
              <option value="senior">Senior Admin</option>
              <option value="manager">Manager</option>
              <option value="director">Director</option>
              <option value="super">Super Admin</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Employee ID *
          </label>
          <input
            type="text"
            required
            className="form-input"
            placeholder="e.g., EMP001, ADM123"
            value={formData.employeeId || ''}
            onChange={(e) => onFormDataChange('employeeId', e.target.value)}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            Your official employee identification number
          </small>
        </div>
      </div>

      {/* Security Notice */}
      <div style={{ 
        backgroundColor: '#fee2e2', 
        border: '1px solid #fecaca',
        padding: '1rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem',
        fontSize: '0.875rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '1.2rem' }}>🔐</span>
          <strong style={{ color: '#dc2626' }}>Security Notice</strong>
        </div>
        <p style={{ color: '#7f1d1d', margin: 0, lineHeight: '1.4' }}>
          Administrator accounts require additional verification and approval. Your registration will be 
          reviewed by the system administrators before access is granted. You will be notified via email 
          once your account is approved.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onBack}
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
          {isLoading ? 'Submitting for Approval...' : 'Submit for Approval'}
        </button>
      </div>
    </form>
  </div>
);

// Customer Form Component
const CustomerForm: React.FC<{
  formData: any;
  error: string | null;
  isLoading: boolean;
  onFormDataChange: (field: string, value: string) => void;
  onCompleteRegistration: (e: React.FormEvent) => void;
  onBack: () => void;
}> = ({ formData, error, isLoading, onFormDataChange, onCompleteRegistration, onBack }) => (
  <div>
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
      <Link to="/" className="logo">Expert Near</Link>
      <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
        Complete Your Customer Profile
      </h2>
      <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
        Help us connect you with the right experts
      </p>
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

    <form onSubmit={onCompleteRegistration}>
      {/* Personal Information */}
      <div style={{ 
        backgroundColor: '#f9fafb', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Personal Information
        </h3>
        
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              First Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={(e) => onFormDataChange('firstName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
              Last Name *
            </label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={(e) => onFormDataChange('lastName', e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Phone Number *
          </label>
          <input
            type="tel"
            required
            className="form-input"
            placeholder="e.g., +919876543210"
            value={formData.phone}
            onChange={(e) => onFormDataChange('phone', e.target.value)}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            We'll use this for service updates and coordination
          </small>
        </div>

        <div className="form-group">
          <LocationSelector
            onLocationChange={(location) => {
              onFormDataChange('stateId', location.stateId || '');
              onFormDataChange('stateName', location.stateName || '');
              onFormDataChange('districtId', location.districtId || '');
              onFormDataChange('districtName', location.districtName || '');
            }}
            initialStateId={formData.stateId}
            initialDistrictId={formData.districtId}
            required
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem', display: 'block', marginTop: '0.5rem' }}>
            This helps us find experts in your area
          </small>
        </div>
      </div>

      {/* Preferences */}
      <div style={{ 
        backgroundColor: '#f0fdf4', 
        padding: '1.5rem', 
        borderRadius: '0.5rem', 
        marginBottom: '1.5rem' 
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
          Service Preferences
        </h3>
        
        <div className="form-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            What services are you most interested in?
          </label>
          <textarea
            className="form-input"
            rows={3}
            placeholder="e.g., Home cleaning, plumbing repairs, tutoring, fitness training..."
            value={formData.preferences || ''}
            onChange={(e) => onFormDataChange('preferences', e.target.value)}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
          />
          <small style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            This helps us recommend relevant experts (optional)
          </small>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={onBack}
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
          {isLoading ? 'Creating Account...' : 'Complete Registration'}
        </button>
      </div>
    </form>
  </div>
);

const Registration: React.FC = () => {
  const [step, setStep] = useState<RegistrationStep>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [contact, setContact] = useState('');
  const [contactType, setContactType] = useState<'phone' | 'email'>('email');
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState<ExpertFormData | CustomerFormData | AdminFormData>(() => {
    const baseData = {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      role: 'customer' as UserRole
    };
    return baseData as CustomerFormData;
  });
  
  const navigate = useNavigate();
  const { sendOTP, register, isLoading, error, clearError } = useSimpleAuth();

  const roleOptions = [
    {
      value: 'customer' as UserRole,
      title: 'Customer',
      description: 'Find and book experts for your needs',
      icon: '🏠'
    },
    {
      value: 'expert' as UserRole,
      title: 'Expert',
      description: 'Offer your professional services',
      icon: '👨‍💼'
    },
    {
      value: 'admin' as UserRole,
      title: 'Administrator',
      description: 'Manage platform operations',
      icon: '⚙️'
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    
    // Update form data based on selected role while preserving existing data
    setFormData(prev => {
      const baseData = {
        firstName: prev.firstName || '',
        lastName: prev.lastName || '',
        phone: prev.phone || '',
        email: prev.email || '',
        role: role
      };
      
      if (role === 'expert') {
        return {
          ...baseData,
          expertise: '',
          experience: '',
          hourlyRate: '',
          bio: '',
          stateId: '',
          stateName: '',
          districtId: '',
          districtName: '',
          availability: '',
          certifications: ''
        } as ExpertFormData;
      } else if (role === 'customer') {
        return {
          ...baseData,
          stateId: '',
          stateName: '',
          districtId: '',
          districtName: '',
          preferences: ''
        } as CustomerFormData;
      } else if (role === 'admin') {
        return {
          ...baseData,
          department: '',
          adminLevel: '',
          employeeId: ''
        } as AdminFormData;
      }
      
      return baseData as CustomerFormData;
    });
    
    setStep('contact');
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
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
      await sendOTP(contact, contactType === 'email', true); // true for registration
      setFormData(prev => ({
        ...prev,
        [contactType]: contact
      }));
      setStep('otp');
      const method = contactType === 'email' ? 'email' : 'SMS';
      alert(`Registration OTP sent successfully via ${method}! ${contactType === 'phone' ? 'Check console for development OTP.' : 'Check your email.'}`);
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

    // Verify OTP and move to details step
    setStep('details');
  };

  const handleResendOtp = async () => {
    try {
      await sendOTP(contact, contactType === 'email', true);
      const method = contactType === 'email' ? 'email' : 'SMS';
      alert(`OTP resent successfully via ${method}!`);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleFormDataChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const registrationData = {
      ...formData,
      otpCode: otp,
      [contactType]: contact
    };

    try {
      await register(registrationData as any);
      // Success message will be handled by navigation or success state
      navigate('/dashboard');
    } catch (error: any) {
      // Error is automatically handled by the auth context and displayed in the UI
      console.error('Registration failed:', error.message);
    }
  };

  const renderRoleSelection = () => (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Link to="/" className="logo">Expert Near</Link>
        <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
          Choose Your Role
        </h2>
        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
          Already have an account? <Link to="/login" style={{ color: '#3b82f6' }}>Sign in here</Link>
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1rem', maxWidth: '600px', margin: '0 auto' }}>
        {roleOptions.map((role) => (
          <button
            key={role.value}
            onClick={() => handleRoleSelect(role.value)}
            style={{
              padding: '1.5rem',
              border: '2px solid #e5e7eb',
              borderRadius: '0.5rem',
              backgroundColor: 'white',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#3b82f6';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ fontSize: '2rem' }}>{role.icon}</div>
              <div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>{role.title}</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                  {role.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderContactForm = () => (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Link to="/" className="logo">Expert Near</Link>
        <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
          Register as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
        </h2>
        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
          Enter your contact information to get started
        </p>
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

      <form onSubmit={handleSendOtp}>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
            Contact Method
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
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setStep('role')}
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
            {isLoading ? 'Sending...' : 'Send OTP'}
          </button>
        </div>
      </form>
    </div>
  );

  const renderOtpForm = () => (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Link to="/" className="logo">Expert Near</Link>
        <h2 style={{ marginTop: '1rem', color: '#1f2937' }}>
          Verify Your {contactType === 'phone' ? 'Phone' : 'Email'}
        </h2>
        <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
          We sent a code to {contact}
        </p>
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
            {isLoading ? 'Verifying...' : 'Verify & Continue'}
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
    </div>
  );

  const renderDetailsForm = () => {
    const commonProps = {
      formData,
      error,
      isLoading,
      onFormDataChange: handleFormDataChange,
      onCompleteRegistration: handleCompleteRegistration,
      onBack: () => setStep('otp')
    };

    switch (selectedRole) {
      case 'expert':
        return <ExpertForm {...commonProps} />;
      case 'customer':
        return <CustomerForm {...commonProps} />;
      case 'admin':
        return <AdminForm {...commonProps} />;
      default:
        return <CustomerForm {...commonProps} />;
    }
  };

  return (
    <div className="login-container" style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '1rem'
    }}>
      <div 
        className="login-form" 
        style={{ 
          maxWidth: step === 'details' ? '700px' : '450px',
          width: '100%',
          backgroundColor: 'white',
          borderRadius: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          padding: step === 'details' ? '2.5rem' : '2rem',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        {step === 'role' && renderRoleSelection()}
        {step === 'contact' && renderContactForm()}
        {step === 'otp' && renderOtpForm()}
        {step === 'details' && renderDetailsForm()}

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link 
            to="/" 
            style={{ 
              color: '#6b7280', 
              fontSize: '0.875rem',
              textDecoration: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            ← Back to Home
          </Link>
        </div>

        {/* Development Helper */}
        {(step === 'otp' || step === 'contact') && (
          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            backgroundColor: '#f0f9ff', 
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            border: '1px solid #bfdbfe'
          }}>
            <strong>💡 Development Info:</strong>
            <br />
            • SMS verification temporarily disabled
            <br />
            • Email OTP will be sent to your email address
            <br />
            • Backend API: <code style={{ backgroundColor: 'white', padding: '0.125rem 0.25rem', borderRadius: '0.25rem' }}>http://localhost:3000</code>
          </div>
        )}
      </div>

      {/* Mobile responsiveness styles */}
      <style>{`
        @media (max-width: 768px) {
          .login-form {
            margin: 0.5rem !important;
            padding: 1.5rem !important;
            max-width: calc(100vw - 1rem) !important;
            border-radius: 0.5rem !important;
          }
          
          .form-group {
            margin-bottom: 1rem;
          }
          
          div[style*="gridTemplateColumns"] {
            grid-template-columns: 1fr !important;
          }
          
          input, select, textarea {
            font-size: 16px !important; /* Prevent zoom on iOS */
          }
        }
        
        @media (max-width: 480px) {
          .login-form {
            padding: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Registration;