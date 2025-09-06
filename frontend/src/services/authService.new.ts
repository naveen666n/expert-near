import { POST, GET } from './api';

// Types for our backend authentication system
export type UserRole = 'expert' | 'customer' | 'admin';

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  role: UserRole;
  status: 'pending_verification' | 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
  mobile_verified: boolean;
  profile_image?: string;
  bio?: string;
  is_master_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user?: User;
    tokens?: AuthTokens;
  };
}

// Registration interfaces
export interface BaseRegistrationData {
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  password: string;
  role: UserRole;
  // Location fields
  country: string;
  state: string;
  mandal: string;
  village: string;
  pincode: string;
}

export interface ExpertRegistrationData extends BaseRegistrationData {
  role: 'expert';
  // Expert specific fields
  specializations: string[];
  skills: Array<{
    name: string;
    price_per_hour: number;
  }>;
  experience_years: number;
  bio: string;
}

export interface CustomerRegistrationData extends BaseRegistrationData {
  role: 'customer';
  // Customer specific fields
  interested_services: string[];
  service_categories: string[];
}

export interface AdminRegistrationData extends BaseRegistrationData {
  role: 'admin';
}

export type RegistrationData = ExpertRegistrationData | CustomerRegistrationData | AdminRegistrationData;

export interface LoginData {
  email: string;
  password: string;
}

export interface VerifyEmailData {
  email: string;
  otp_code: string;
}

export interface ResendOTPData {
  email: string;
}

class NewAuthService {
  private readonly AUTH_BASE_URL = '/api/v1/auth';

  // Register new user (Expert or Customer)
  async register(data: RegistrationData): Promise<AuthResponse> {
    try {
      // Determine the correct endpoint based on role
      const endpoint = data.role === 'expert' ? 'register/expert' : 'register/customer';
      
      // Transform data to match backend expectations
      const backendData = {
        firstName: data.first_name,
        lastName: data.last_name,
        email: data.email,
        password: data.password,
        confirmPassword: data.password, // Backend requires this
        phone: data.mobile,
        agreeTerms: true, // Backend requires this
        marketingEmails: false,
        // Add other required fields based on role
        ...(data.role === 'expert' && {
          businessName: data.first_name + ' ' + data.last_name + ' Services',
          businessType: 'individual'
        })
      };
      
      const response = await POST<AuthResponse>(`${this.AUTH_BASE_URL}/${endpoint}`, backendData);
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Verify email with OTP
  async verifyEmail(data: VerifyEmailData): Promise<AuthResponse> {
    try {
      const response = await POST<AuthResponse>(`${this.AUTH_BASE_URL}/verify-email`, data);
      
      // If verification successful and tokens provided, store them
      if (response.success && response.data?.tokens && response.data?.user) {
        this.storeTokens(response.data.tokens);
        this.storeUser(response.data.user);
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Email verification failed');
    }
  }

  // Resend OTP
  async resendOTP(data: ResendOTPData): Promise<AuthResponse> {
    try {
      const response = await POST<AuthResponse>(`${this.AUTH_BASE_URL}/resend-otp`, data);
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to resend OTP');
    }
  }

  // Login user
  async login(data: LoginData): Promise<AuthResponse> {
    try {
      const response = await POST<AuthResponse>(`${this.AUTH_BASE_URL}/login`, data);
      
      // If login successful, store tokens and user data
      if (response.success && response.data?.tokens && response.data?.user) {
        this.storeTokens(response.data.tokens);
        this.storeUser(response.data.user);
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  // Get user profile
  async getProfile(): Promise<AuthResponse> {
    try {
      const response = await GET<AuthResponse>(`${this.AUTH_BASE_URL}/profile`);
      
      // Update stored user data
      if (response.success && response.data?.user) {
        this.storeUser(response.data.user);
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get profile');
    }
  }

  // Refresh access token
  async refreshToken(): Promise<AuthResponse> {
    try {
      const refreshToken = this.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await POST<AuthResponse>(`${this.AUTH_BASE_URL}/refresh`, {
        refresh_token: refreshToken
      });

      // Update tokens
      if (response.success && response.data?.tokens) {
        this.storeTokens(response.data.tokens);
      }

      return response;
    } catch (error: any) {
      // If refresh fails, clear all auth data
      this.clearAuth();
      throw new Error(error.message || 'Token refresh failed');
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      await POST(`${this.AUTH_BASE_URL}/logout`);
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Always clear local storage
      this.clearAuth();
    }
  }

  // Check token validity
  async checkToken(): Promise<AuthResponse> {
    try {
      const response = await GET<AuthResponse>(`${this.AUTH_BASE_URL}/check`);
      return response;
    } catch (error: any) {
      throw new Error(error.message || 'Token check failed');
    }
  }

  // Local storage management
  private storeTokens(tokens: AuthTokens): void {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  }

  private storeUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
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

  // Get access token
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // Get refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Check user role
  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  // Check if user is admin
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  // Check if user is master admin
  isMasterAdmin(): boolean {
    const user = this.getCurrentUser();
    return !!(user?.role === 'admin' && user?.is_master_admin);
  }

  // Check if user is expert
  isExpert(): boolean {
    return this.hasRole('expert');
  }

  // Check if user is customer
  isCustomer(): boolean {
    return this.hasRole('customer');
  }

  // Check if email is verified
  isEmailVerified(): boolean {
    const user = this.getCurrentUser();
    return user?.email_verified || false;
  }

  // Clear authentication data
  clearAuth(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  // Get user status
  getUserStatus(): User['status'] | null {
    const user = this.getCurrentUser();
    return user?.status || null;
  }

  // Check if user needs verification
  needsVerification(): boolean {
    const user = this.getCurrentUser();
    return user?.status === 'pending_verification' || !user?.email_verified;
  }

  // Update user profile in local storage (optimistic update)
  updateUserProfile(userData: Partial<User>): void {
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      this.storeUser(updatedUser);
    }
  }
}

// Create and export singleton instance
const newAuthService = new NewAuthService();
export default newAuthService;