// Simple API service for backend integration - Updated  
import type { SendOTPResponse, LoginResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Re-export types (should work with type-only imports)
export type { SendOTPResponse, LoginResponse } from '../types/api';

class SimpleApiService {
  private extractErrorMessage(errorResponse: any, fallback: string): string {
    // Handle LoopBack error format: { error: { message: "..." } }
    // Also handle direct format: { message: "..." }
    return errorResponse.error?.message || errorResponse.message || fallback;
  }

  async sendOTP(phoneOrEmail: string, isEmail: boolean = false): Promise<SendOTPResponse> {
    const body = isEmail 
      ? { email: phoneOrEmail, type: 'login' }
      : { phone: phoneOrEmail, type: 'login' };

    const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to send OTP');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async login(phoneOrEmail: string, otpCode: string, isEmail: boolean = false): Promise<LoginResponse> {
    const body = isEmail 
      ? { email: phoneOrEmail, otpCode, type: 'login' }
      : { phone: phoneOrEmail, otpCode, type: 'login' };

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Login failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async register(userData: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    role: string;
    otpCode: string;
    // Expert specific fields
    expertise?: string;
    experience?: string;
    hourlyRate?: string;
    bio?: string;
    location?: string;
    availability?: string;
    certifications?: string;
    // Customer specific fields  
    preferences?: string;
    // Admin specific fields
    department?: string;
    adminLevel?: string;
    employeeId?: string;
  }): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Registration failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async sendRegistrationOTP(phoneOrEmail: string, isEmail: boolean = false): Promise<SendOTPResponse> {
    const body = isEmail 
      ? { email: phoneOrEmail, type: 'registration' }
      : { phone: phoneOrEmail, type: 'registration' };

    const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to send OTP');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async ping(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ping`);
    return response.json();
  }

  async logout(refreshToken?: string): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      // Logout should not fail the user experience
      console.warn('Logout request failed, but continuing with local logout');
    }
  }

  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Session refresh failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // ================ LOCATION APIs ================

  async getStates(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/locations/states`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to load states');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async getDistrictsByState(stateId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/locations/states/${stateId}/districts`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to load districts');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async getMandalsByDistrict(districtId: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/locations/districts/${districtId}/mandals`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to load mandals');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async getVillagesByMandal(mandalId: string, limit: number = 100): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/locations/mandals/${mandalId}/villages?limit=${limit}`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to load villages');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async searchVillages(searchTerm: string, options: {
    stateId?: string;
    districtId?: string;
    mandalId?: string;
    limit?: number;
  } = {}): Promise<any> {
    const params = new URLSearchParams();
    if (searchTerm) params.append('q', searchTerm);
    if (options.stateId) params.append('stateId', options.stateId);
    if (options.districtId) params.append('districtId', options.districtId);
    if (options.mandalId) params.append('mandalId', options.mandalId);
    if (options.limit) params.append('limit', options.limit.toString());

    const response = await fetch(`${API_BASE_URL}/locations/villages/search?${params}`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Village search failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async autocompleteVillages(searchTerm: string, limit: number = 10): Promise<string[]> {
    if (!searchTerm || searchTerm.length < 2) {
      return [];
    }

    const response = await fetch(`${API_BASE_URL}/locations/villages/autocomplete?q=${encodeURIComponent(searchTerm)}&limit=${limit}`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Autocomplete failed');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async getLocationStats(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/locations/stats`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMessage = this.extractErrorMessage(errorResponse, 'Failed to load location statistics');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Admin API methods
  async getAdminStats(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/admin/stats`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      throw new Error(this.extractErrorMessage(errorResponse, 'Failed to fetch admin stats'));
    }
    
    return response.json();
  }

  async getCommissions(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/commissions`);
    
    if (!response.ok) {
      const errorResponse = await response.json();
      throw new Error(this.extractErrorMessage(errorResponse, 'Failed to fetch commissions'));
    }
    
    return response.json();
  }

  async createCommission(commission: {
    name: string;
    description?: string;
    rate: number;
    type: 'percentage' | 'fixed';
    serviceCategory?: string;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/commissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commission),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      throw new Error(this.extractErrorMessage(errorResponse, 'Failed to create commission'));
    }

    return response.json();
  }

  async updateCommission(id: string, commission: Partial<{
    name: string;
    description?: string;
    rate: number;
    type: 'percentage' | 'fixed';
    serviceCategory?: string;
  }>): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/commissions/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commission),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      throw new Error(this.extractErrorMessage(errorResponse, 'Failed to update commission'));
    }

    return response.json();
  }

  async deleteCommission(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/commissions/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      throw new Error(this.extractErrorMessage(errorResponse, 'Failed to delete commission'));
    }
  }
}

export const simpleApiService = new SimpleApiService();