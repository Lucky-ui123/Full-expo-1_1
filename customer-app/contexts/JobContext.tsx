import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import client from '../api/client';
import { AuthContext } from './AuthContext';

export const JobContext = createContext<any>(null);

export const JobProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useContext(AuthContext);
  const [activeJobs, setActiveJobs] = useState<any[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const pollRef = useRef<any>(null);

  const fetchMyJobs = async () => {
    setIsLoadingJobs(true);
    try {
      const res = await client.get('/jobs/user');
      if (res.data?.status === 'success') {
        setActiveJobs(res.data.data.jobs);
      }
    } catch (err: any) {
      if (err.response?.status === 403) {
        console.warn('[JOB-CONTEXT] Permission denied (403). Stopping auto-poll.');
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
      }
      console.error('Failed to fetch jobs', err.message);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  // Auto-poll every 15s when authenticated so Bookings tab updates without manual refresh
  useEffect(() => {
    if (user) {
      fetchMyJobs();
      pollRef.current = setInterval(() => {
        fetchMyJobs();
      }, 15000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [user?.id]);

  const createJob = async (jobData: any) => {
    try {
      const res = await client.post('/jobs', jobData);
      if (res.data?.status === 'success') {
        await fetchMyJobs();
        return res.data.data.job;
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      console.error('Failed to create job', msg);
      throw new Error(msg);
    }
  };

  const fetchJobById = async (jobId: string) => {
    try {
      const res = await client.get(`/jobs/${jobId}`);
      if (res.data?.status === 'success') {
        return res.data.data.job;
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      console.error('Failed to fetch job details', msg);
      throw new Error(msg);
    }
  };

  const searchWorkers = async (skill: string) => {
    try {
      const res = await client.get(`/workers?skill=${encodeURIComponent(skill)}&isAvailable=true`);
      if (res.data?.status === 'success') {
        return res.data.data.workers;
      }
    } catch (err) {
      console.error('Failed to search workers', err);
    }
    return [];
  };

  const fetchWorkerById = async (workerId: string) => {
    try {
      const res = await client.get(`/workers/${workerId}`);
      if (res.data?.status === 'success') {
        return res.data.data.worker;
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      console.error('Failed to fetch worker details', msg);
      throw new Error(msg);
    }
  };

  const acceptWorker = async (jobId: string, workerId: string) => {
    try {
      const res = await client.post(`/jobs/${jobId}/accept-worker`, { workerId });
      return res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      console.error('Failed to accept worker', msg);
      throw new Error(msg);
    }
  };

  const createPaymentOrder = async (jobId: string, amount: number) => {
    try {
      const res = await client.post('/payments/create-order', { jobId, amount });
      return res.data;
    } catch (err) {
      console.error('Failed to create payment order', err);
      throw err;
    }
  };

  const verifyPayment = async (paymentData: any) => {
    try {
      const res = await client.post('/payments/verify', paymentData);
      return res.data;
    } catch (err) {
      console.error('Failed to verify payment', err);
      throw err;
    }
  };

  const [conversations, setConversations] = useState<any[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const fetchConversations = async () => {
    setIsLoadingMessages(true);
    try {
      const res = await client.get('/messages/conversations');
      if (res.data?.status === 'success') {
        setConversations(res.data.data.chats);
      }
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      const res = await client.get(`/messages/${chatId}`);
      if (res.data?.status === 'success') {
        return res.data.data.messages;
      }
    } catch (err) {
      console.error('Failed to fetch messages', err);
      throw err;
    }
  };

  const sendMessageToChat = async (chatId: string, text: string) => {
    try {
      const res = await client.post(`/messages/${chatId}`, { text });
      return res.data;
    } catch (err) {
      console.error('Failed to send message', err);
      throw err;
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      const res = await client.delete(`/messages/message/${messageId}`);
      return res.data;
    } catch (err) {
      console.error('Failed to delete message', err);
      throw err;
    }
  };

  const markMessagesAsRead = async (chatId: string) => {
    try {
      await client.patch(`/messages/${chatId}/read`);
    } catch (err) {
      console.error('Failed to mark messages as read', err);
    }
  };

  const confirmCompletion = async (jobId: string) => {
    try {
      const res = await client.post(`/jobs/${jobId}/confirm-completion`);
      await fetchMyJobs();
      return res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      console.error('Failed to confirm completion', msg);
      throw new Error(msg);
    }
  };

  const submitRating = async (jobId: string, workerId: string, score: number, review: string) => {
    try {
      const res = await client.post('/ratings', { jobId, workerId, score, review });
      return res.data;
    } catch (err) {
      console.error('Failed to submit rating', err);
      throw err;
    }
  };

  return (
    <JobContext.Provider value={{
      activeJobs,
      isLoadingJobs,
      fetchMyJobs,
      createJob,
      fetchJobById,
      searchWorkers,
      fetchWorkerById,
      acceptWorker,
      confirmCompletion,
      createPaymentOrder,
      submitRating,
      verifyPayment,
      conversations,
      isLoadingMessages,
      fetchConversations,
      fetchMessages,
      sendMessageToChat,
      deleteMessage,
      markMessagesAsRead
    }}>
      {children}
    </JobContext.Provider>
  );
};
