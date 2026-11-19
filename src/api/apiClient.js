const defaultUrl = (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
  ? window.location.origin
  : 'http://localhost:5000';

const rawUrl = (import.meta.env.VITE_API_URL || defaultUrl).trim().replace(/\/+$/, '');
let normalizedUrl = rawUrl;
if (!/^https?:\/\//i.test(normalizedUrl)) {
  normalizedUrl = `https://${normalizedUrl}`;
}
normalizedUrl = normalizedUrl.replace(/\/api\/?$/i, '');

export const SERVER_URL = normalizedUrl;
export const BASE_URL = `${SERVER_URL}/api`;

const getAuthHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('taskpulse_auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

export const apiClient = {
  async get(endpoint) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      if (response.status === 401 && typeof window !== 'undefined' && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/me')) {
        console.warn('Session expired or unauthorized request. Redirecting to login.');
      }
      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        if (errorJson) return errorJson;
        throw new Error(`HTTP Error ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`API GET ${endpoint} notice:`, error.message);
      throw error;
    }
  },

  async post(endpoint, body) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        if (errorJson) return errorJson;
        throw new Error(`HTTP Error ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`API POST ${endpoint} notice:`, error.message);
      throw error;
    }
  },

  async put(endpoint, body) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        if (errorJson) return errorJson;
        throw new Error(`HTTP Error ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`API PUT ${endpoint} notice:`, error.message);
      throw error;
    }
  },

  async patch(endpoint, body) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        if (errorJson) return errorJson;
        throw new Error(`HTTP Error ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`API PATCH ${endpoint} notice:`, error.message);
      throw error;
    }
  },

  async delete(endpoint) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) {
        const errorJson = await response.json().catch(() => null);
        if (errorJson) return errorJson;
        throw new Error(`HTTP Error ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`API DELETE ${endpoint} notice:`, error.message);
      throw error;
    }
  }
};
