const prisma = require('../utils/prismaClient');
const notificationService = require('./notificationService');

const getConversations = async (userId, role) => {
  if (role === 'CUSTOMER') {
    return prisma.chat.findMany({
      where: { userId },
      include: {
        job: { select: { title: true, status: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 }
      },
      orderBy: { updatedAt: 'desc' }
    });
  } else {
    // For workers: Find individual chats OR group chats for jobs they are hired for
    // We fetch JobApplications with status ACCEPTED, STARTED, COMPLETED for this worker
    const assignedJobIds = (await prisma.jobApplication.findMany({
      where: { 
        workerId: userId, 
        status: { in: ['ACCEPTED', 'STARTED', 'COMPLETED'] }
      },
      select: { jobId: true }
    })).map(a => a.jobId);

    return prisma.chat.findMany({
      where: {
        OR: [
          { workerId: userId },
          { type: 'GROUP', jobId: { in: assignedJobIds } }
        ]
      },
      include: {
        job: { select: { title: true, status: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 }
      },
      orderBy: { updatedAt: 'desc' }
    });
  }
};

const getMessages = async (chatId) => {
  const messages = await prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: 'asc' }
  });

  // Fetch sender names for all messages from the unified User table
  const senderIds = [...new Set(messages.map(m => m.senderId))];
  
  const users = await prisma.user.findMany({
    where: { id: { in: senderIds } },
    select: { id: true, name: true, role: true, profileImage: true }
  });
  
  const senderMap = {};
  users.forEach(u => {
    senderMap[u.id] = {
      name: u.name || (u.role === 'WORKER' ? 'Worker' : 'Customer'),
      image: u.profileImage
    };
  });

  return messages.map(m => ({
    ...m,
    senderName: senderMap[m.senderId]?.name || 'Unknown',
    senderImage: senderMap[m.senderId]?.image || null
  }));
};

const sendMessage = async (chatId, senderId, text, senderRole) => {
  return prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: { chatId, senderId, text, senderRole }
    });
    
    const chat = await tx.chat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
      include: { 
        job: { 
          include: { 
            applications: { 
              where: { status: { in: ['ACCEPTED', 'STARTED', 'COMPLETED'] } } 
            } 
          } 
        } 
      }
    });

    // Notify recipients
    const sender = await tx.user.findUnique({
      where: { id: senderId },
      select: { name: true }
    });
    const senderName = sender?.name || 'Someone';

    if (chat.type === 'INDIVIDUAL') {
      const recipientId = chat.userId === senderId ? chat.workerId : chat.userId;
      if (recipientId) {
        await notificationService.createNotification({
          recipientId,
          title: senderName,
          message: text.length > 50 ? `${text.substring(0, 47)}...` : text,
          type: 'MESSAGE',
          relatedId: chatId,
          metadata: { messageId: message.id }
        });
      }
    } else {
      // GROUP chat: Notify all participants EXCEPT sender
      const participants = [chat.userId, ...chat.job.applications.map(a => a.workerId)];
      const recipients = participants.filter(pid => pid !== senderId);

      for (const recipientId of recipients) {
        await notificationService.createNotification({
          recipientId,
          title: `${senderName} in ${chat.job.title}`,
          message: text.length > 50 ? `${text.substring(0, 47)}...` : text,
          type: 'MESSAGE',
          relatedId: chatId,
          metadata: { messageId: message.id }
        });
      }
    }
    
    return message;
  });
};

const createChat = async (jobId, userId, workerId, type = 'INDIVIDUAL') => {
  if (type === 'GROUP') {
    return prisma.chat.upsert({
      where: { 
        // We need a unique way to find the group chat. 
        // Since we removed @unique from jobId, we rely on jobId + type filter
        id: (await prisma.chat.findFirst({ where: { jobId, type: 'GROUP' } }))?.id || 'new-uuid' 
      },
      update: {},
      create: { 
        jobId, 
        userId, 
        type: 'GROUP',
        name: 'Team Discussion' 
      }
    });
  }

  // Individual chat logic: Try to find existing first to avoid duplication
  const existing = await prisma.chat.findFirst({
    where: { jobId, userId, workerId, type: 'INDIVIDUAL' }
  });

  if (existing) return existing;

  return prisma.chat.create({
    data: { jobId, userId, workerId, type: 'INDIVIDUAL' }
  });
};

const deleteMessage = async (messageId, senderId) => {
  return prisma.message.update({
    where: { id: messageId, senderId }, // Security: only sender can delete
    data: { 
      isDeleted: true,
      text: "This message was deleted" // Optional: placeholder text
    }
  });
};

const updateMessageStatus = async (messageId, status) => {
  return prisma.message.update({
    where: { id: messageId },
    data: { status }
  });
};

const markMessagesAsRead = async (chatId, userId) => {
  return prisma.message.updateMany({
    where: { 
      chatId, 
      senderId: { not: userId },
      status: { not: 'READ' }
    },
    data: { status: 'READ' }
  });
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  createChat,
  deleteMessage,
  updateMessageStatus,
  markMessagesAsRead
};
