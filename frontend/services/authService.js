import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, TOKEN_STORAGE_KEY } from './apiClient';

export const loginUser = async (email, password) => {
  const response = await api.post('/api/auth/login', {
    email: email.trim().toLowerCase(),
    password,
  });

  const token = response?.data?.token;
  if (!token) {
    throw new Error('Token not found in login response.');
  }

  await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
  console.log('[AUTH] Token stored successfully.');
  return response.data;
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
  console.log('[AUTH] Token removed successfully.');
};

export const getStoredToken = async () => {
  return AsyncStorage.getItem(TOKEN_STORAGE_KEY);
};