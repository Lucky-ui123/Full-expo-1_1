import React, { createContext, useState, useEffect, useContext } from 'react';
import client from '../api/client';
import { AuthContext } from './AuthContext';

export const JobContext = createContext();

export const JobProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [isOnline, setIsOnline] = useState(false);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [activeJob, setActiveJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [jobHistory, setJobHistory] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Re-fetch jobs and activity when authenticated
  useEffect(() => {
    let interval;
    if (isAuthenticated) {
      // Always fetch assigned and applied jobs if logged in
      fetchWorkerActivity();
      fetchAppliedJobs();
      
      // Only fetch NEW open jobs if online
      if (isOnline) {
        fetchJobs();
      }

      // Polling every 10 seconds
      interval = setInterval(() => {
        fetchWorkerActivity();
        fetchAppliedJobs();
        if (isOnline) {
          fetchJobs();
        }
      }, 10000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAuthenticated, isOnline]);

  const toggleOnlineStatus = async () => {
    // In a full implementation, update backend `/workers/:id/availability` here
    setIsOnline(!isOnline);
  };

  const fetchJobs = async () => {
    try {
      setIsLoadingJobs(true);
      const res = await client.get('/jobs/open');
      if (res.data?.status === 'success') {
        const jobs = res.data.data.jobs;

        // Map backend fields (title, price) to frontend expected fields (role, pay)
        const mappedJobs = (jobs || []).map(j => ({
          ...j,
          role: j.title || j.role || 'Service Request',
          pay: j.price || j.pay || 0,
          date: j.date || (j.createdAt ? new Date(j.createdAt).toLocaleDateString() : "Today"),
          time: j.time || "Flexible",
          status: j.status === 'OPEN' ? 'new' : (j.status || 'new')
        }));

        setAvailableJobs(mappedJobs);
      }
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  const fetchWorkerActivity = async () => {
    try {
      const res = await client.get('/jobs/worker');
      if (res.data?.status === 'success') {
        const jobs = res.data.data.jobs;
        
        const mappedJobs = (jobs || []).map(j => {
          // The backend now returns the specific worker's application status directly as applicationStatus
          // or in the 'applications' array if included
          const myApp = j.applications && j.applications[0];
          return {
            ...j,
            id: j.id,
            role: j.title || j.role || 'Service Request',
            pay: j.price || j.pay || 0,
            customer: j.user?.name || 'Customer',
            instructions: j.description || 'No specific instructions provided.',
            // Prioritize applicationStatus which is the flat field returned by getWorkerJobs service
            status: j.applicationStatus || (myApp ? myApp.status : j.status),
            startTime: j.startTime || (myApp ? myApp.startTime : null),
            actualHours: j.actualHours || (myApp ? myApp.actualHours : 0),
            secondsWorked: j.secondsWorked || 0
          };
        });

        // Hired means status is ACCEPTED or STARTED (IN_PROGRESS)
        const assigned = mappedJobs.filter(j => ['ACCEPTED', 'STARTED'].includes(j.status));
        setAssignedJobs(assigned);

        // Active means specifically STARTED
        const inProgress = assigned.find(j => j.status === 'STARTED');
        setActiveJob(inProgress || null);

        // History
        const history = mappedJobs.filter(j => j.status === 'COMPLETED');
        setJobHistory(history);
      }
    } catch (error) {
      console.error('Failed to fetch worker activity', error);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const res = await client.get('/jobs/applications');
      if (res.data?.status === 'success') {
        const apps = res.data.data.applications;
        const mappedApps = (apps || []).map(app => ({
          id: app.job.id,
          role: app.job.title || 'Service Request',
          pay: app.job.price || 0,
          location: app.job.location || 'N/A',
          status: app.status, // PENDING, ACCEPTED, REJECTED, STARTED, COMPLETED
          appliedAt: app.createdAt
        }));
        setAppliedJobs(mappedApps);
      }
    } catch (error) {
      console.error('Failed to fetch applied jobs', error);
    }
  };

  const applyToJob = async (jobId) => {
    try {
      const res = await client.post(`/jobs/${jobId}/apply`);
      if (res.data?.status === 'success') {
        // Just remove from available list and refresh applications
        setAvailableJobs(prev => prev.filter(j => j.id !== jobId));
        fetchAppliedJobs();
        fetchWorkerActivity();
      }
    } catch (error) {
      console.error('Failed to apply for job', error.response?.data || error.message);
    }
  };

  const rejectJob = (jobId) => {
    setAvailableJobs(availableJobs.filter(j => j.id !== jobId));
  };

  // Start the job (application level)
  const startJob = async (jobId) => {
    try {
      await client.post(`/jobs/${jobId}/start`);
      fetchWorkerActivity();
      fetchAppliedJobs();
    } catch (error) {
      console.error('Failed to start job', error);
    }
  };

  const completeJob = async (secondsWorked = 0, jobId = null) => {
    const targetId = jobId || activeJob?.id;
    if (!targetId) {
      console.error('completeJob: no job id available');
      return;
    }
    try {
      await client.post(`/jobs/${targetId}/complete`);
      setActiveJob(null);
      await fetchWorkerActivity();
      await fetchAppliedJobs();
    } catch (error) {
      console.error('Failed to complete job', error.response?.data || error.message);
      throw error;
    }
  };

  const fetchConversations = async () => {
    try {
      setIsLoadingMessages(true);
      const res = await client.get('/messages/conversations');
      if (res.data?.status === 'success') {
        setConversations(res.data.data.chats || []);
      }
    } catch (error) {
      console.error('Failed to fetch conversations', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const res = await client.get(`/messages/${chatId}`);
      if (res.data?.status === 'success') {
        return res.data.data.messages || [];
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch messages', error);
      throw error;
    }
  };

  const sendMessageToChat = async (chatId, text) => {
    try {
      const res = await client.post(`/messages/${chatId}`, { text });
      return res.data?.status === 'success';
    } catch (error) {
      console.error('Failed to send message', error);
      throw error;
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      const res = await client.delete(`/messages/message/${messageId}`);
      return res.data?.status === 'success';
    } catch (error) {
      console.error('Failed to delete message', error);
      throw error;
    }
  };

  const markMessagesAsRead = async (chatId) => {
    try {
      await client.patch(`/messages/${chatId}/read`);
    } catch (error) {
      console.error('Failed to mark messages as read', error);
    }
  };

  return (
    <JobContext.Provider value={{
      isOnline,
      toggleOnlineStatus,
      availableJobs,
      activeJob,
      assignedJobs,
      jobHistory,
      appliedJobs,
      earnings,
      acceptJob: applyToJob, // Alias for backward compatibility
      applyToJob,
      rejectJob,
      startJob,
      completeJob,
      isLoadingJobs,
      fetchJobs,
      fetchWorkerActivity,
      fetchAppliedJobs,
      conversations,
      isLoadingMessages,
      fetchConversations,
      fetchMessages,
      fetchMessages,
      sendMessageToChat,
      deleteMessage,
      markMessagesAsRead
    }}>
      {children}
    </JobContext.Provider>
  );
};
