import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// Interceptor que agrega sess_id automáticamente a cada request
api.interceptors.request.use(async (config) => {
  const sessId = await AsyncStorage.getItem('sess_id');
  if (sessId) {
    config.params = { ...config.params, sess_id: sessId };
  }
  return config;
});

// Logging para debugging durante tests
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.log(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.message);
    return Promise.reject(error);
  },
);