import axios, { AxiosInstance } from 'axios';
import { useAuthStore } from '@/store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

class APIClient {
  public client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({ baseURL });

    // Request interceptor
    this.client.interceptors.request.use((config) => {
      const { accessToken } = useAuthStore.getState();
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    });
  }

  async get(url: string, config = {}) { return this.client.get(url, config); }
  async post(url: string, data = {}, config = {}) { return this.client.post(url, data, config); }
  async delete(url: string, config = {}) { return this.client.delete(url, config); }
}

export const api = new APIClient(API_URL);
