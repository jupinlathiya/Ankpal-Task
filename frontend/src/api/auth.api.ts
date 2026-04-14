import api from './axios';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth.types';
import type { ApiResponse } from '@/types/api.types';

export const authApi = {
  login(data: LoginRequest) {
    return api.post<ApiResponse<AuthResponse>>('/auth/login', data);
  },

  register(data: RegisterRequest) {
    return api.post<ApiResponse<AuthResponse>>('/auth/register', data);
  },

  refresh() {
    return api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
  },

  logout() {
    return api.post('/auth/logout');
  },
};
