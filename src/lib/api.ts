import { Platform } from 'react-native';
import axios from 'axios';
import { authStorage } from './auth-storage';

// Use localhost:5000 for web, and your computer's IP for mobile
const API_URL = Platform.OS === 'web'
  ? 'http://localhost:5000/api'
  : 'http://192.168.1.100:5000/api'; // Replace with your computer's IP for mobile testing

console.log('[API] Using API URL:', API_URL);

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add interceptor to include auth token if available
api.interceptors.request.use(async (config) => {
  const authData = await authStorage.getAuthData();
  if (authData && config.headers) {
    config.headers['X-User-Id'] = authData.id;
  }
  return config;
});

// Add response interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear auth state on unauthorized
      await authStorage.clearAuthData();
      if (Platform.OS === 'web') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
