export enum UserType {
  CUSTOMER = 'customer',
  EXPERT = 'expert',
  ADMIN = 'admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification'
}

export interface Address {
  street?: string;
  landmark?: string;
  villageId?: string;
  mandalId?: string;
  districtId?: string;
  stateId?: string;
  pincode?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  userType: UserType;
  role: UserType; // Alias for userType for compatibility
  status: UserStatus;
  dateOfBirth?: string;
  gender?: string;
  profileImageUrl?: string;
  address?: Address;
  phoneVerified: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  userType: UserType;
  dateOfBirth?: string;
  gender?: string;
  address?: Address;
}

export interface LoginRequest {
  phone: string;
  otp?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}