import React, { useState } from 'react';
import newAuthService from '../../services/authService.new';

interface AdminAuthProps {
  onSuccess: (message: string) => void;
  onError: (error: string) => void;
}

const AdminAuth: React.FC<AdminAuthProps> = ({ onSuccess, onError }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState<any>({
    email: '',
    password: ''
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
        // Check if user is admin
        if (response.data.user.role !== 'admin') {
          onError('Access denied. Admin credentials required.');
          return;
        }

        const userName = `${response.data.user.first_name} ${response.data.user.last_name}`;
        onSuccess(`Welcome back, ${userName}!`);
        
        // Redirect to admin dashboard
        setTimeout(() => {
          if (response.data.user.is_master_admin) {
            window.location.href = '/admin/master-dashboard';
          } else {
            window.location.href = '/admin/dashboard';
          }
        }, 2000);
        
      } else {
        onError(response.message || 'Login failed');
      }
    } catch (error: any) {
      onError(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">🔐</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Portal</h1>
          <p className="text-gray-600">
            Restricted access for administrators only
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Admin Email
            </label>
            <input
              type="email"
              value={loginData.email}
              onChange={(e) => updateLoginData('email', e.target.value)}
              placeholder="Enter admin email"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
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
              placeholder="Enter admin password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold py-3 px-6 rounded-lg hover:from-red-700 hover:to-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing in...' : 'Admin Sign In'}
          </button>
        </form>

        {/* Security Notice */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start">
            <span className="text-yellow-600 text-lg mr-2">⚠️</span>
            <div>
              <h4 className="text-sm font-medium text-yellow-800 mb-1">Security Notice</h4>
              <p className="text-xs text-yellow-700">
                This is a restricted area. All access attempts are logged and monitored.
                Only authorized administrators should attempt to log in.
              </p>
            </div>
          </div>
        </div>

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

export default AdminAuth;