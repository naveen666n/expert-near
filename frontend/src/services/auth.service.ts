import { POST, PUT } from './api';
import { User, LoginRequest, AuthResponse, CreateUserRequest } from '../types';

export class AuthService {
  // Send OTP to phone number
  async sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
    return POST('/auth/send-otp', { phone });
  }

  // Verify OTP and login
  async verifyOtp(phone: string, otp: string): Promise<AuthResponse> {
    const response = await POST<AuthResponse>('/auth/verify-otp', { phone, otp });
    
    if (response.token) {
      localStorage.setItem('accessToken', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  // Register new user
  async register(userData: CreateUserRequest): Promise<AuthResponse> {
    const response = await POST<AuthResponse>('/auth/register', userData);
    
    if (response.token) {
      localStorage.setItem('accessToken', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await POST('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  // Get current user from localStorage
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        localStorage.removeItem('user');
      }
    }
    return null;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken') && !!this.getCurrentUser();
  }

  // Refresh token
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await POST<AuthResponse>('/auth/refresh', {
      refreshToken,
    });

    if (response.token) {
      localStorage.setItem('accessToken', response.token);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  }

  // Update user profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await PUT<User>('/auth/profile', userData);
    localStorage.setItem('user', JSON.stringify(response));
    return response;
  }
}

export const authService = new AuthService();