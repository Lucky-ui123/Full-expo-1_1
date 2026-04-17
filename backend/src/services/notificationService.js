const prisma = require('../utils/prismaClient');
const { getIo, isUserInChat, isUserOnline } = require('../socket/socketServer');
const { Expo } = require('expo-server-sdk');

// Create a new Expo SDK client
const expo = new Expo();

/**
 * Send a push notification via Expo
 */
const sendPushNotification = async (userId, payload) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { pushToken: true }
    });

    if (!user || !user.pushToken) {
      console.log(`[EXPO PUSH] User ${userId} has no push token. Skipping.`);
      return null;
    }

    if (!Expo.isExpoPushToken(user.pushToken)) {
      console.error(`[EXPO PUSH] Push token ${user.pushToken} is not a valid Expo push token`);
      return null;
    }

    // Prepare the message
    const message = {
      to: user.pushToken,
      sound: 'default',
      title: payload.title,
      body: payload.message,
      data: {
        type: payload.type || 'DEFAULT',
        relatedId: payload.relatedId || '',
        metadata: payload.metadata || {},
      },
    };

    // Send the notification
    const chunks = expo.chunkPushNotifications([message]);
    const tickets = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error('[EXPO PUSH] Error sending chunk:', error);
      }
    }

    // Inspect tickets for failures
    for (const ticket of tickets) {
      if (ticket.status === 'error') {
        console.error(`[EXPO PUSH] Error in ticket: ${ticket.message}`);
        if (ticket.details && ticket.details.error === 'DeviceNotRegistered') {
          console.warn(`[EXPO PUSH] 🗑️ Cleaning up invalid token for ${userId}`);
          await prisma.user.update({
            where: { id: userId },
            data: { pushToken: null }
          });
        }
      }
    }

    console.log(`[EXPO PUSH] Successfully processed for ${userId}`);
    return tickets;
  } catch (error) {
    console.error(`[EXPO PUSH] Critical failure for ${userId}:`, error.message);
    return null;
  }
};

/**
 * Smart Notification Entry Point: Decides between Socket and Push
 */
const createNotification = async (data) => {
  const { recipientId, title, message, type, relatedId, metadata } = data;

  try {
    // 1. Persist to database
    const notification = await prisma.notification.create({
      data: { recipientId, title, message, type, relatedId }
    });

    // 2. Determine delivery channel
    const chatId = type === 'MESSAGE' ? relatedId : null;

    // Attach metadata for real-time receipt
    const emitData = { ...notification, metadata };

    if (chatId && isUserInChat(recipientId, chatId)) {
      // Recipient is ACTIVELY in the chat. Do nothing (socket handled by message flow).
      console.log(`[NOTIFY] Recipient ${recipientId} is in-chat. No alert sent.`);
    } else if (isUserOnline(recipientId)) {
      // Recipient is online but NOT in this chat. Send socket notification.
      try {
        const io = getIo();
        io.to(`user_${recipientId}`).emit('notification', emitData);
        console.log(`[NOTIFY] Socket-emitted to online user: ${recipientId}`);
      } catch (e) {
        console.warn('[NOTIFY] Socket fallback to Expo Push.');
        await sendPushNotification(recipientId, data);
      }
    } else {
      // Recipient is offline. Send Expo Push Notification.
      console.log(`[NOTIFY] Recipient ${recipientId} is offline. Sending EXPO PUSH.`);
      await sendPushNotification(recipientId, data);
    }

    return notification;
  } catch (error) {
    console.error('[ERROR] Notification flow failed:', error);
    throw error;
  }
};

module.exports = {
  createNotification,
  sendPushNotification,
  getNotifications: async (recipientId) => {
    return prisma.notification.findMany({
      where: { recipientId },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
  },
  markAsRead: async (id, recipientId) => {
    return prisma.notification.update({
      where: { id, recipientId },
      data: { read: true }
    });
  },
  markAllAsRead: async (recipientId) => {
    return prisma.notification.updateMany({
      where: { recipientId, read: false },
      data: { read: true }
    });
  }
};
