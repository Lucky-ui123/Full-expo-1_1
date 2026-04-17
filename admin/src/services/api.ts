import axios from 'axios';
import { Stats, APIResponse, User, Job } from '@/types';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Admin specific endpoints
export const adminApi = {
  getStats: async (): Promise<APIResponse<Stats>> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  getWorkers: async (): Promise<APIResponse<{ workers: User[] }>> => {
    const response = await api.get('/admin/workers');
    return response.data;
  },
  getCustomers: async (): Promise<APIResponse<{ customers: User[] }>> => {
    const response = await api.get('/admin/customers');
    return response.data;
  },
  getHotels: async (): Promise<APIResponse<{ hotels: User[] }>> => {
    const response = await api.get('/admin/hotels');
    return response.data;
  },
  getJobs: async (): Promise<APIResponse<{ jobs: Job[] }>> => {
    const response = await api.get('/admin/jobs');
    return response.data;
  },
  
  // Actions
  approveUser: async (userId: string) => {
    const response = await api.patch(`/users/${userId}`, { isVerified: true });
    return response.data;
  },

  suspendUser: async (userId: string) => {
    // Suspend now just sets isVerified to false and could potentially block the user
    // In MVP, we just unverify them or set a profileCompleted = false
    const response = await api.patch(`/users/${userId}`, { isVerified: false });
    return response.data;
  },

  verifyCustomer: async (userId: string, data: { status: 'APPROVED' | 'REJECTED', reason?: string }) => {
    const response = await api.patch(`/users/${userId}/verify`, data);
    return response.data;
  },
  
  deleteUser: async (userId: string) => {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  },

  cancelJob: async (jobId: string) => {
    const response = await api.patch(`/jobs/${jobId}`, { status: 'CANCELLED' });
    return response.data;
  }
};

export default api;
