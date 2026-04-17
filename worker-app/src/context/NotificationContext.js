import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import client from '../api/client';
import { Platform } from 'react-native';

const IP_ADDRESS = '192.168.121.226';
const SOCKET_URL = Platform.OS === 'web' 
  ? 'http://localhost:5000'
  : `http://${IP_ADDRESS}:5000`;

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);

  const fetchNotifications = async () => {
    try {
      const res = await client.get('/notifications');
      if (res.data?.status === 'success') {
        const notifs = res.data.data.notifications;
        setNotifications(notifs);
        setUnreadCount(notifs.filter(n => !n.read).length);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchNotifications();

      const newSocket = io(SOCKET_URL);
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('[DEBUG] Socket connected from Worker App');
        newSocket.emit('join', user.id);
      });

      newSocket.on('notification', (notification) => {
        console.log('[DEBUG] New real-time notification received:', notification);
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  const markAsRead = async (id) => {
    try {
      await client.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      markAsRead,
      refreshNotifications: fetchNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
