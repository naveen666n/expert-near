import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { simpleApiService } from '../services/simple-api.service';
import type { LoginResponse } from '../types/api';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  role: string;
  status: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  sendOTP: (phoneOrEmail: string, isEmail?: boolean, isRegistration?: boolean) => Promise<void>;
  login: (phoneOrEmail: string, otpCode: string, isEmail?: boolean) => Promise<void>;
  register: (userData: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    role: string;
    otpCode: string;
  }) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const SimpleAuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const savedUser = localStorage.getItem('user');
        const accessToken = localStorage.getItem('accessToken');
        
        if (savedUser && accessToken) {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const sendOTP = async (phoneOrEmail: string, isEmail: boolean = false, isRegistration: boolean = false): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      if (isRegistration) {
        await simpleApiService.sendRegistrationOTP(phoneOrEmail, isEmail);
      } else {
        await simpleApiService.sendOTP(phoneOrEmail, isEmail);
      }
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phoneOrEmail: string, otpCode: string, isEmail: boolean = false): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response: LoginResponse = await simpleApiService.login(phoneOrEmail, otpCode, isEmail);
      
      // Save auth data
      localStorage.setItem('user', JSON.stringify(response.user));
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      setUser(response.user);
      setIsAuthenticated(true);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    role: string;
    otpCode: string;
  }): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response: LoginResponse = await simpleApiService.register(userData);
      
      // Save auth data
      localStorage.setItem('user', JSON.stringify(response.user));
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      setUser(response.user);
      setIsAuthenticated(true);
    } catch (error: any) {
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
  };

  const clearError = (): void => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    error,
    sendOTP,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useSimpleAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useSimpleAuth must be used within a SimpleAuthProvider');
  }
  return context;
};