import React, { useState } from 'react';
import newAuthService from '../../services/authService.new';

interface LoginFormProps {
  onSuccess: (message: string) => void;
  onError: (error: string) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, onError }) => {
  const [step, setStep] = useState<'login' | 'verify' | 'success'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  // Form data
  const [loginData, setLoginData] = useState<any>({
    email: '',
    password: ''
  });

  const [otpData, setOTPData] = useState<any>({
    email: '',
    otp_code: ''
  });

  const updateLoginData = (field: string, value: string) => {
    setLoginData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginData.email.trim() || !loginData.password.trim()) {
      onError('Please enter both email and password');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(loginData.email)) {
      onError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await newAuthService.login(loginData);
      
      if (response.success && response.data?.user && response.data?.tokens) {
        // Login successful
        setStep('success');
        const userName = `${response.data.user.first_name} ${response.data.user.last_name}`;
        onSuccess(`Welcome back, ${userName}!`);
        
        // Redirect based on user role
        setTimeout(() => {
          switch (response.data.user.role) {
            case 'expert':
              window.location.href = '/expert/dashboard';
              break;
            case 'customer':
              window.location.href = '/customer/dashboard';
              break;
            case 'admin':
              window.location.href = '/admin/dashboard';
              break;
            default:
              window.location.href = '/dashboard';
          }
        }, 2000);
        
      } else {
        onError(response.message || 'Login failed');
      }
    } catch (error: any) {
      // Check if it's an email verification error
      if (error.message.includes('verify your email') || error.message.includes('verification')) {
        setUserEmail(loginData.email);
        setOTPData({ email: loginData.email, otp_code: '' });
        setStep('verify');
        onError('Please verify your email first. Check your inbox for verification code.');
      } else {
        onError(error.message || 'Login failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otpData.otp_code.trim()) {
      onError('Please enter the verification code');
      return;
    }

    if (otpData.otp_code.length !== 6) {
      onError('Verification code must be 6 digits');
      return;
    }

    setIsLoading(true);

    try {
      const response = await newAuthService.verifyEmail(otpData);
      
      if (response.success) {
        setStep('success');
        onSuccess('Email verified successfully! You are now logged in.');
        
        // Redirect after verification
        setTimeout(() => {
          if (response.data?.user) {
            switch (response.data.user.role) {
              case 'expert':
                window.location.href = '/expert/dashboard';
                break;
              case 'customer':
                window.location.href = '/customer/dashboard';
                break;
              default:
                window.location.href = '/dashboard';
            }
          }
        }, 2000);
      } else {
        onError(response.message || 'Email verification failed');
      }
    } catch (error: any) {
      onError(error.message || 'Email verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!userEmail) return;
    
    setIsLoading(true);

    try {
      const response = await newAuthService.resendOTP({ email: userEmail });
      
      if (response.success) {
        onSuccess('Verification code resent successfully! Check your email.');
      } else {
        onError(response.message || 'Failed to resend verification code');
      }
    } catch (error: any) {
      onError(error.message || 'Failed to resend verification code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">🔑</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {step === 'login' ? 'Welcome Back' : 
             step === 'verify' ? 'Verify Email' : 
             'Success!'}
          </h1>
          <p className="text-gray-600">
            {step === 'login' ? 'Sign in to your Expert Near account' :
             step === 'verify' ? 'Enter the verification code sent to your email' :
             'You have been successfully logged in!'}
          </p>
        </div>

        {/* Login Step */}
        {step === 'login' && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => updateLoginData('email', e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => updateLoginData('password', e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* Email Verification Step */}
        {step === 'verify' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                We've sent a verification code to <strong>{userEmail}</strong>. 
                Please check your email and enter the code below.
              </p>
            </div>

            <form onSubmit={handleEmailVerification} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={otpData.otp_code}
                  onChange={(e) => setOTPData(prev => ({ ...prev, otp_code: e.target.value }))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors text-center text-lg font-mono"
                  required
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="flex-1 bg-gray-100 text-gray-700 font-medium py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Verifying...' : 'Verify'}
                </button>
              </div>
            </form>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Didn't receive the code?{' '}
                <button
                  onClick={handleResendOTP}
                  disabled={isLoading}
                  className="text-purple-600 hover:text-purple-700 font-medium disabled:opacity-50"
                >
                  Resend Code
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Success Step */}
        {step === 'success' && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-green-600 text-2xl">✓</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Login Successful!</h3>
              <p className="text-gray-600">
                You're being redirected to your dashboard...
              </p>
            </div>
            <div className="flex justify-center">
              <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        )}

        {/* Registration Links */}
        {step === 'login' && (
          <div className="mt-8 space-y-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">Don't have an account?</p>
              <div className="space-y-3">
                <button
                  onClick={() => window.location.href = '/register/expert'}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium py-2 px-4 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors"
                >
                  Join as Expert
                </button>
                <button
                  onClick={() => window.location.href = '/register/customer'}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium py-2 px-4 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-colors"
                >
                  Join as Customer
                </button>
              </div>
            </div>
            
            <div className="text-center pt-4 border-t border-gray-200">
              <button
                onClick={() => window.location.href = '/admin'}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Admin Portal →
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <button
            onClick={() => window.location.href = '/'}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;