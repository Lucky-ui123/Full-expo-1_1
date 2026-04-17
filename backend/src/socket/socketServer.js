const { Server } = require('socket.io');

let io;

// Presence Tracking Maps
const userToSocket = new Map(); // userId -> socketId
const socketToUser = new Map(); // socketId -> userId
const socketToChat = new Map(); // socketId -> chatId

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', 
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[SOCKET] Connected: ${socket.id}`);

    // Join personal room for notifications
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      
      // Track presence
      userToSocket.set(userId, socket.id);
      socketToUser.set(socket.id, userId);
      
      console.log(`[PRESENCE] User ${userId} is now ONLINE`);
    });

    // Join specific chat room for real-time messaging
    socket.on('joinChat', (chatId) => {
      socket.join(`chat_${chatId}`);
      socketToChat.set(socket.id, chatId);
      console.log(`[PRESENCE] User ${socketToUser.get(socket.id)} joined chat: ${chatId}`);
    });

    // Leave a chat room
    socket.on('leaveChat', () => {
      const chatId = socketToChat.get(socket.id);
      if (chatId) {
        socket.leave(`chat_${chatId}`);
        socketToChat.delete(socket.id);
        console.log(`[PRESENCE] User ${socketToUser.get(socket.id)} left chat: ${chatId}`);
      }
    });

    // Handle message delivery receipt
    socket.on('messageReceived', async ({ messageId, chatId }) => {
      const prisma = require('../utils/prismaClient');
      try {
        await prisma.message.update({
          where: { id: messageId },
          data: { status: 'DELIVERED' }
        });

        // Broadcast status update back to the sender in the chat
        socket.to(`chat_${chatId}`).emit('messageStatusUpdate', {
          messageId,
          status: 'DELIVERED'
        });
      } catch (err) {
        console.error('[SOCKET] Error updating delivered status:', err.message);
      }
    });

    // Handle message status updates (READ)
    socket.on('messageRead', ({ messageId, chatId }) => {
      socket.to(`chat_${chatId}`).emit('messageStatusUpdate', {
        messageId,
        status: 'READ'
      });
    });

    // Handle message deletion
    socket.on('messageDeleted', ({ messageId, chatId }) => {
      socket.to(`chat_${chatId}`).emit('messageDeleted', { messageId });
    });

    socket.on('disconnect', () => {
      const userId = socketToUser.get(socket.id);
      if (userId) {
        userToSocket.delete(userId);
        socketToUser.delete(socket.id);
        socketToChat.delete(socket.id);
        console.log(`[PRESENCE] User ${userId} is now OFFLINE`);
      }
    });
  });

  return io;
};

/**
 * Check if a user is actively in a specific chat room
 */
const isUserInChat = (userId, chatId) => {
  const socketId = userToSocket.get(userId);
  if (!socketId) return false;
  return socketToChat.get(socketId) === chatId;
};

/**
 * Check if a user is online
 */
const isUserOnline = (userId) => {
  return userToSocket.has(userId);
};

const getIo = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIo, isUserInChat, isUserOnline };
