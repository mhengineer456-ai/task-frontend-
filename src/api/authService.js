import { apiClient } from './apiClient.js';
import { getDeviceFingerprint } from '../utils/deviceFingerprint.js';

export const authService = {
  async login(email, password, securityKey) {
    const { deviceFingerprint, deviceName } = getDeviceFingerprint();
    const res = await apiClient.post('/auth/login', { email, password, securityKey, deviceFingerprint, deviceName });
    if (res && res.success && res.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('taskpulse_auth_token', res.token);
      }
    }
    return res;
  },

  async sendOtp({ email, purpose = 'login', securityKey }) {
    return await apiClient.post('/auth/send-otp', { email, purpose, securityKey });
  },

  async loginWithOtp({ email, otp, securityKey }) {
    const { deviceFingerprint, deviceName } = getDeviceFingerprint();
    const res = await apiClient.post('/auth/verify-otp-login', { email, otp, securityKey, deviceFingerprint, deviceName });
    if (res && res.success && res.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('taskpulse_auth_token', res.token);
      }
    }
    return res;
  },

  async register(registrationData) {
    const { deviceFingerprint, deviceName } = getDeviceFingerprint();
    const res = await apiClient.post('/auth/register', { ...registrationData, deviceFingerprint, deviceName });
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

  async resendOtp(params) {
    return await apiClient.post('/auth/send-otp', params);
  },

  async verifyOtp(params) {
    return await apiClient.post('/auth/verify-otp-login', params);
  }
};
