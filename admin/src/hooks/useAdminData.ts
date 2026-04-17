"use client";

import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/services/api';
import { User, Job, Stats, APIResponse } from '@/types';

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getStats();
      if (res.status === 'success') {
        setStats(res.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch platform statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refresh: fetchStats };
}

export function useWorkers() {
  const [workers, setWorkers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getWorkers();
      if (res.status === 'success') {
        setWorkers(res.data.workers);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch worker list');
    } finally {
      setLoading(false);
    }
  }, []);

  const approveWorker = async (userId: string) => {
    try {
      await adminApi.approveUser(userId);
      await fetchWorkers();
    } catch (err: any) {
      setError(err.message || 'Failed to approve worker');
    }
  };

  const suspendWorker = async (userId: string) => {
    try {
      await adminApi.suspendUser(userId);
      await fetchWorkers();
    } catch (err: any) {
      setError(err.message || 'Failed to suspend worker');
    }
  };

  const deleteWorker = async (userId: string) => {
    try {
      await adminApi.deleteUser(userId);
      await fetchWorkers();
    } catch (err: any) {
      setError(err.message || 'Failed to delete worker');
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  return { workers, loading, error, refresh: fetchWorkers, approveWorker, suspendWorker, deleteWorker };
}

export function useCustomers() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCustomers();
      if (res.status === 'success') {
        setCustomers(res.data.customers);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch customer list');
    } finally {
      setLoading(false);
    }
  }, []);

  const suspendCustomer = async (userId: string) => {
    try {
      await adminApi.suspendUser(userId);
      await fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to suspend customer');
    }
  };

  const verifyCustomer = async (userId: string, status: 'APPROVED' | 'REJECTED', reason?: string) => {
    try {
      await adminApi.verifyCustomer(userId, { status, reason });
      await fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to verify customer');
      throw err; // throw to be able to catch it in the UI and show a toast/error if needed
    }
  };

  const deleteCustomer = async (userId: string) => {
    try {
      await adminApi.deleteUser(userId);
      await fetchCustomers();
    } catch (err: any) {
      setError(err.message || 'Failed to delete customer');
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return { customers, loading, error, refresh: fetchCustomers, suspendCustomer, verifyCustomer, deleteCustomer };
}

export function useHotels() {
  const [hotels, setHotels] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHotels = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getHotels();
      if (res.status === 'success') {
        setHotels(res.data.hotels);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch hotel list');
    } finally {
      setLoading(false);
    }
  }, []);

  const approveHotel = async (userId: string) => {
    try {
      await adminApi.approveUser(userId);
      await fetchHotels();
    } catch (err: any) {
      setError(err.message || 'Failed to approve hotel');
    }
  };

  const suspendHotel = async (userId: string) => {
    try {
      await adminApi.suspendUser(userId);
      await fetchHotels();
    } catch (err: any) {
      setError(err.message || 'Failed to suspend hotel');
    }
  };

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  return { hotels, loading, error, refresh: fetchHotels, approveHotel, suspendHotel };
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getJobs();
      if (res.status === 'success') {
        setJobs(res.data.jobs);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch bookings list');
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelJob = async (jobId: string) => {
    try {
      await adminApi.cancelJob(jobId);
      await fetchJobs();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel job');
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return { jobs, loading, error, refresh: fetchJobs, cancelJob };
}
