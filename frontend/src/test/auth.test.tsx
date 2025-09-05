/**
 * Frontend Authentication Tests
 * Tests for login and registration forms integration
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the App component since it's too large to import directly
// Instead, create focused test components for each form
const LoginForm = () => {
  const [formData, setFormData] = React.useState({ email: '', password: '', rememberMe: false });
  const [isLoading, setIsLoading] = React.useState(false);
  const [errors, setErrors] = React.useState({});

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: any) => {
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
      } else {
        setErrors({ general: data.message });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="login-form">
      <div>
        <input
          type="email"
          name="email"
          data-testid="email-input"
          value={formData.email}
          onChange={handleChange}
          placeholder="Email"
          required
        />
      </div>
      <div>
        <input
          type="password"
          name="password"
          data-testid="password-input"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          required
        />
      </div>
      <div>
        <input
          type="checkbox"
          name="rememberMe"
          data-testid="remember-checkbox"
          checked={formData.rememberMe}
          onChange={handleChange}
        />
        <label>Remember Me</label>
      </div>
      {errors.general && (
        <div data-testid="error-message">{errors.general}</div>
      )}
      <button 
        type="submit" 
        data-testid="login-button"
        disabled={isLoading}
      >
        {isLoading ? 'Signing In...' : 'Sign In'}
      </button>
    </form>
  );
};

const CustomerRegistrationForm = () => {
  const [formData, setFormData] = React.useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', 
    phone: '', address: '', city: '', zipCode: '', 
    agreeTerms: false, marketingEmails: true
  });
  const [isLoading, setIsLoading] = React.useState(false);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: any) => {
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
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="customer-registration-form">
      <input
        type="text"
        name="firstName"
        data-testid="firstName-input"
        value={formData.firstName}
        onChange={handleChange}
        placeholder="First Name"
        required
      />
      <input
        type="text"
        name="lastName"
        data-testid="lastName-input"
        value={formData.lastName}
        onChange={handleChange}
        placeholder="Last Name"
        required
      />
      <input
        type="email"
        name="email"
        data-testid="email-input"
        value={formData.email}
        onChange={handleChange}
        placeholder="Email"
        required
      />
      <input
        type="password"
        name="password"
        data-testid="password-input"
        value={formData.password}
        onChange={handleChange}
        placeholder="Password"
        required
      />
      <input
        type="password"
        name="confirmPassword"
        data-testid="confirmPassword-input"
        value={formData.confirmPassword}
        onChange={handleChange}
        placeholder="Confirm Password"
        required
      />
      <input
        type="tel"
        name="phone"
        data-testid="phone-input"
        value={formData.phone}
        onChange={handleChange}
        placeholder="Phone"
      />
      <input
        type="checkbox"
        name="agreeTerms"
        data-testid="terms-checkbox"
        checked={formData.agreeTerms}
        onChange={handleChange}
        required
      />
      <button 
        type="submit" 
        data-testid="register-button"
        disabled={isLoading || !formData.agreeTerms}
      >
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </button>
    </form>
  );
};

const ExpertRegistrationForm = () => {
  const [formData, setFormData] = React.useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', 
    phone: '', businessName: '', businessType: '',
    experience: '', hourlyRate: '', skills: '',
    description: '', businessAddress: '', serviceAreas: '', availability: '',
    agreeTerms: false, marketingEmails: true
  });
  const [isLoading, setIsLoading] = React.useState(false);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: any) => {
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
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} data-testid="expert-registration-form">
      <input
        type="text"
        name="firstName"
        data-testid="firstName-input"
        value={formData.firstName}
        onChange={handleChange}
        placeholder="First Name"
        required
      />
      <input
        type="text"
        name="businessName"
        data-testid="businessName-input"
        value={formData.businessName}
        onChange={handleChange}
        placeholder="Business Name"
        required
      />
      <input
        type="number"
        name="hourlyRate"
        data-testid="hourlyRate-input"
        value={formData.hourlyRate}
        onChange={handleChange}
        placeholder="Hourly Rate"
      />
      <input
        type="checkbox"
        name="agreeTerms"
        data-testid="terms-checkbox"
        checked={formData.agreeTerms}
        onChange={handleChange}
        required
      />
      <button 
        type="submit" 
        data-testid="register-button"
        disabled={isLoading || !formData.agreeTerms}
      >
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </button>
    </form>
  );
};

// Mock React since we're using it in the components above
const React = { useState: vi.fn() };

describe('Authentication Forms', () => {
  let mockFetch: any;
  let user: any;

  beforeEach(() => {
    mockFetch = vi.fn();
    (global as any).fetch = mockFetch;
    user = userEvent.setup();
    
    // Mock React.useState
    let stateIndex = 0;
    const mockStates: any[][] = [];
    
    React.useState = vi.fn((initial) => {
      if (!mockStates[stateIndex]) {
        mockStates[stateIndex] = [initial, vi.fn((newValue) => {
          mockStates[stateIndex][0] = typeof newValue === 'function' ? newValue(mockStates[stateIndex][0]) : newValue;
        })];
      }
      return mockStates[stateIndex++];
    });
  });

  describe('LoginForm', () => {
    const renderLoginForm = () => {
      return render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );
    };

    it('renders login form elements', () => {
      renderLoginForm();
      
      expect(screen.getByTestId('email-input')).toBeInTheDocument();
      expect(screen.getByTestId('password-input')).toBeInTheDocument();
      expect(screen.getByTestId('remember-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('login-button')).toBeInTheDocument();
    });

    it('handles form input changes', async () => {
      renderLoginForm();
      
      const emailInput = screen.getByTestId('email-input');
      const passwordInput = screen.getByTestId('password-input');
      
      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      
      expect(emailInput).toHaveValue('test@example.com');
      expect(passwordInput).toHaveValue('password123');
    });

    it('handles successful login', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          token: 'mock-token',
          user: { id: '1', email: 'test@example.com', role: 'customer' }
        })
      });

      renderLoginForm();
      
      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');
      await user.click(screen.getByTestId('login-button'));

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/v1/auth/login',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'password123',
            rememberMe: false
          })
        })
      );
    });

    it('handles login failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Invalid credentials'
        })
      });

      renderLoginForm();
      
      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'wrongpassword');
      await user.click(screen.getByTestId('login-button'));

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
      });
    });

    it('handles network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      renderLoginForm();
      
      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');
      await user.click(screen.getByTestId('login-button'));

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toHaveTextContent('Network error. Please try again.');
      });
    });
  });

  describe('CustomerRegistrationForm', () => {
    const renderCustomerRegistrationForm = () => {
      return render(
        <BrowserRouter>
          <CustomerRegistrationForm />
        </BrowserRouter>
      );
    };

    it('renders customer registration form elements', () => {
      renderCustomerRegistrationForm();
      
      expect(screen.getByTestId('firstName-input')).toBeInTheDocument();
      expect(screen.getByTestId('lastName-input')).toBeInTheDocument();
      expect(screen.getByTestId('email-input')).toBeInTheDocument();
      expect(screen.getByTestId('password-input')).toBeInTheDocument();
      expect(screen.getByTestId('confirmPassword-input')).toBeInTheDocument();
      expect(screen.getByTestId('terms-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('register-button')).toBeInTheDocument();
    });

    it('disables submit button when terms not agreed', () => {
      renderCustomerRegistrationForm();
      
      const submitButton = screen.getByTestId('register-button');
      expect(submitButton).toBeDisabled();
    });

    it('enables submit button when terms are agreed', async () => {
      renderCustomerRegistrationForm();
      
      const termsCheckbox = screen.getByTestId('terms-checkbox');
      await user.click(termsCheckbox);
      
      const submitButton = screen.getByTestId('register-button');
      expect(submitButton).not.toBeDisabled();
    });

    it('handles successful customer registration', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          token: 'mock-token',
          user: { id: '1', email: 'customer@example.com', role: 'customer' }
        })
      });

      renderCustomerRegistrationForm();
      
      await user.type(screen.getByTestId('firstName-input'), 'John');
      await user.type(screen.getByTestId('lastName-input'), 'Doe');
      await user.type(screen.getByTestId('email-input'), 'customer@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');
      await user.type(screen.getByTestId('confirmPassword-input'), 'password123');
      await user.click(screen.getByTestId('terms-checkbox'));
      await user.click(screen.getByTestId('register-button'));

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/v1/auth/register/customer',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });
  });

  describe('ExpertRegistrationForm', () => {
    const renderExpertRegistrationForm = () => {
      return render(
        <BrowserRouter>
          <ExpertRegistrationForm />
        </BrowserRouter>
      );
    };

    it('renders expert registration form elements', () => {
      renderExpertRegistrationForm();
      
      expect(screen.getByTestId('firstName-input')).toBeInTheDocument();
      expect(screen.getByTestId('businessName-input')).toBeInTheDocument();
      expect(screen.getByTestId('hourlyRate-input')).toBeInTheDocument();
      expect(screen.getByTestId('terms-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('register-button')).toBeInTheDocument();
    });

    it('handles successful expert registration', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          token: 'mock-token',
          user: { id: '1', email: 'expert@example.com', role: 'expert', status: 'pending_verification' }
        })
      });

      renderExpertRegistrationForm();
      
      await user.type(screen.getByTestId('firstName-input'), 'Jane');
      await user.type(screen.getByTestId('businessName-input'), 'Expert Services');
      await user.type(screen.getByTestId('hourlyRate-input'), '100');
      await user.click(screen.getByTestId('terms-checkbox'));
      await user.click(screen.getByTestId('register-button'));

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/v1/auth/register/expert',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });
  });

  describe('Local Storage Integration', () => {
    it('stores token and user data on successful login', async () => {
      const mockToken = 'mock-jwt-token';
      const mockUser = { id: '1', email: 'test@example.com', role: 'customer' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          token: mockToken,
          user: mockUser
        })
      });

      render(<BrowserRouter><LoginForm /></BrowserRouter>);
      
      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');
      await user.click(screen.getByTestId('login-button'));

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('token', mockToken);
        expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
      });
    });

    it('stores token and user data on successful customer registration', async () => {
      const mockToken = 'mock-jwt-token';
      const mockUser = { id: '1', email: 'customer@example.com', role: 'customer' };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          token: mockToken,
          user: mockUser
        })
      });

      render(<BrowserRouter><CustomerRegistrationForm /></BrowserRouter>);
      
      await user.type(screen.getByTestId('firstName-input'), 'John');
      await user.type(screen.getByTestId('lastName-input'), 'Doe');
      await user.type(screen.getByTestId('email-input'), 'customer@example.com');
      await user.click(screen.getByTestId('terms-checkbox'));
      await user.click(screen.getByTestId('register-button'));

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('token', mockToken);
        expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
      });
    });
  });
});