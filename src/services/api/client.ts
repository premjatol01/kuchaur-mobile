import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * KuchAur Backend API URL:

 * - Production cloud backend on Render: https://kuchaur-backend.onrender.com/api
 * - Local fallback (if local backend is explicitly running on port 5000)
 */
export const RENDER_CLOUD_API_URL = 'https://kuchaur-backend.onrender.com/api';

export const getBackendBaseUrl = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  return RENDER_CLOUD_API_URL;
};

export const DEFAULT_API_URL = getBackendBaseUrl();

export const apiClient = axios.create({
  baseURL: DEFAULT_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT access token to every request with safe error recovery
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('kuchaur_mobile_token');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // Safe fallback
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401 unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem('kuchaur_mobile_token');
        await AsyncStorage.removeItem('kuchaur_mobile_user');

      } catch {}
    }
    return Promise.reject(error);
  }
);
