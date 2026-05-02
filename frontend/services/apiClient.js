import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.2.17:5000';
const TOKEN_STORAGE_KEY = 'auth_token';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

    if (token) {
      config.headers = config.headers || {};

      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    const method = (response?.config?.method || 'GET').toUpperCase();
    const url = response?.config?.url || '';
    console.log(`[API] ${method} ${url} -> ${response.status}`, response.data);
    return response;
  },
  (error) => {
    const method = (error?.config?.method || 'GET').toUpperCase();
    const url = error?.config?.url || '';
    const status = error?.response?.status;
    const message = error?.response?.data?.message || error.message || 'Request failed';

    console.error(`[API ERROR] ${method} ${url} -> ${status || 'NO_STATUS'}: ${message}`);
    return Promise.reject(error);
  }
);

export { api, API_URL, TOKEN_STORAGE_KEY };