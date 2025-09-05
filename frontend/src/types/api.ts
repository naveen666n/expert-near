// API types for frontend
export interface SendOTPResponse {
  success: boolean;
  message: string;
  otpId?: string;
}

export interface LoginResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    role: string;
    status: string;
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}