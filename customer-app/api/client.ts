import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from './config';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 5000, // 5 second timeout — fast failure, no stuck splash
  headers: {
    'Content-Type': 'application/json',
    'X-App-Role': 'CUSTOMER',
  },
});

// Interceptor to add JWT token to every request
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching token from storage', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default client;
