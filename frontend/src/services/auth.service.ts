import apiService from './api';
import { User, LoginRequest, AuthResponse, CreateUserRequest } from '../types';

export class AuthService {
  // Send OTP to phone number
  async sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
    return apiService.post('/auth/send-otp', { phone });
  }

  // Verify OTP and login
  async verifyOtp(phone: string, otp: string): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/verify-otp', { phone, otp });
    
    if (response.token) {
      apiService.setAuthToken(response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  // Register new user
  async register(userData: CreateUserRequest): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/register', userData);
    
    if (response.token) {
      apiService.setAuthToken(response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error);
    } finally {
      apiService.removeAuthToken();
      localStorage.removeItem('user');
      localStorage.removeItem('refresh_token');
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
    return apiService.isAuthenticated() && !!this.getCurrentUser();
  }

  // Refresh token
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiService.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });

    if (response.token) {
      apiService.setAuthToken(response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
    }

    return response;
  }

  // Update user profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await apiService.put<User>('/auth/profile', userData);
    localStorage.setItem('user', JSON.stringify(response));
    return response;
  }
}

export const authService = new AuthService();