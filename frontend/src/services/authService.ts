import { POST } from './api';
import { UserType, User, AuthResponse } from '../types';

export interface SendOTPRequest {
  phone?: string;
  email?: string;
  type?: 'LOGIN' | 'REGISTRATION';
}

export interface RegisterUserRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  role: UserType;
  dateOfBirth?: string;
  gender?: string;
  address?: any;
  otpCode: string;
  // Expert-specific fields
  expertise?: string;
  experience?: string;
  hourlyRate?: string;
  bio?: string;
  location?: string;
  availability?: string;
  certifications?: string;
}

export interface LoginRequest {
  phone?: string;
  email?: string;
  otpCode: string;
  type?: 'LOGIN';
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

class AuthService {
  // Send OTP for registration or login
  async sendOTP(data: SendOTPRequest): Promise<{ success: boolean; message: string }> {
    return POST('/auth/send-otp', data);
  }

  // Register new user
  async register(data: RegisterUserRequest): Promise<LoginResponse> {
    const response = await POST<LoginResponse>('/auth/register', data);
    
    // Store tokens
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response;
  }

  // Login user
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await POST<LoginResponse>('/auth/login', data);
    
    // Store tokens
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response;
  }

  // Logout user
  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');
    
    try {
      await POST('/auth/logout', { refreshToken });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call result
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  // Get current user from storage
  getCurrentUser(): User | null {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user from storage:', error);
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('accessToken');
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Get access token
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // Get refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  // Refresh access token
  async refreshToken(): Promise<LoginResponse> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await POST<LoginResponse>('/auth/refresh', { refreshToken });
    
    // Update stored tokens
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response;
  }

  // Check user role
  hasRole(role: UserType): boolean {
    const user = this.getCurrentUser();
    return user?.userType === role;
  }

  // Check if user has specific permission
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    // This would depend on your permission system
    // For now, just check role-based permissions
    switch (user?.userType) {
      case UserType.ADMIN:
        return true; // Admins have all permissions
      case UserType.EXPERT:
        return ['view_bookings', 'update_profile', 'manage_availability'].includes(permission);
      case UserType.CUSTOMER:
        return ['create_booking', 'update_profile', 'view_bookings'].includes(permission);
      default:
        return false;
    }
  }

  // Update user profile (optimistic update)
  updateUserProfile(userData: Partial<User>): void {
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }
}

// Create singleton instance
const authService = new AuthService();
export default authService;