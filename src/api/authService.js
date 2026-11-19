import { apiClient } from './apiClient.js';

export const authService = {
  async login(email, password) {
    const res = await apiClient.post('/auth/login', { email, password });
    if (res && res.success && res.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('taskpulse_auth_token', res.token);
      }
    }
    return res;
  },

  async register(registrationData) {
    const res = await apiClient.post('/auth/register', registrationData);
    if (res && res.success && res.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('taskpulse_auth_token', res.token);
      }
    }
    return res;
  },

  async getMe() {
    return await apiClient.get('/auth/me');
  },

  getToken() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('taskpulse_auth_token') || null;
  },

  setToken(token) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('taskpulse_auth_token', token);
    }
  },

  removeToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('taskpulse_auth_token');
    }
  },

  async resendOtp(pendingUserId, deliveryMethod = 'email') {
    return await apiClient.post('/auth/resend-otp', { pendingUserId, deliveryMethod });
  },

  async verifyOtp(pendingUserId, enteredOtp) {
    return await apiClient.post('/auth/verify-otp', { pendingUserId, enteredOtp });
  }
};
