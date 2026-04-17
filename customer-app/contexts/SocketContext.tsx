import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import { BASE_URL } from '../api/config';

export const SocketContext = createContext<Socket | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      const socketUrl = BASE_URL.replace('/api', '');
      const newSocket = io(socketUrl, {
        transports: ['websocket'],
        query: { userId: user.id }
      });

      newSocket.on('connect', () => {
        console.log('[SOCKET] Connected to server (Customer)');
        newSocket.emit('join', user.id);
      });

      // Global listener for delivery receipts
      newSocket.on('newMessage', (message) => {
        if (message.senderId !== user.id) {
          console.log('[SOCKET] Message reached device:', message.id);
          newSocket.emit('messageReceived', { 
            messageId: message.id, 
            chatId: message.chatId 
          });
        }
      });

      newSocket.on('notification', (notif: any) => {
        if (notif.type === 'MESSAGE' && notif.metadata?.messageId) {
          console.log('[SOCKET] Message notification reached device:', notif.metadata.messageId);
          newSocket.emit('messageReceived', { 
            messageId: notif.metadata.messageId, 
            chatId: notif.relatedId 
          });
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
        console.log('[SOCKET] Disconnected (Customer)');
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [isAuthenticated, user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
