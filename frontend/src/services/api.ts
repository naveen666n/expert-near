import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: any) => {
    return response;
  },
  async (error: any) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      
      // Try to refresh token
      if (refreshToken && !originalRequest._retry) {
        originalRequest._retry = true;
        
        try {
          const response = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
            refreshToken: refreshToken
          });
          
          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token or retry failed
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Generic API function
export const apiCall = async <T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  url: string,
  data?: any,
  config?: any
): Promise<T> => {
  try {
    const response = await api({
      method,
      url,
      data,
      ...config,
    });
    
    return response.data;
  } catch (error: any) {
    // Handle API errors
    if (error.response?.data) {
      throw new Error(error.response.data.error?.message || error.response.data.message || 'An error occurred');
    } else if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error('Network error occurred');
    }
  }
};

// Specific HTTP methods
export const GET = <T = any>(url: string, config?: any): Promise<T> => 
  apiCall<T>('GET', url, undefined, config);

export const POST = <T = any>(url: string, data?: any, config?: any): Promise<T> => 
  apiCall<T>('POST', url, data, config);

export const PUT = <T = any>(url: string, data?: any, config?: any): Promise<T> => 
  apiCall<T>('PUT', url, data, config);

export const DELETE = <T = any>(url: string, config?: any): Promise<T> => 
  apiCall<T>('DELETE', url, undefined, config);

export const PATCH = <T = any>(url: string, data?: any, config?: any): Promise<T> => 
  apiCall<T>('PATCH', url, data, config);

// File upload helper
export const uploadFile = async (url: string, file: File, progressCallback?: (progress: number) => void): Promise<any> => {
  const formData = new FormData();
  formData.append('file', file);

  return apiCall('POST', url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressCallback && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
        progressCallback(progress);
      }
    },
  });
};

export default api;