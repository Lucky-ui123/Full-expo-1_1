const messageService = require('../services/messageService');
const AppError = require('../utils/AppError');
const { getIo } = require('../socket/socketServer');

exports.getConversations = async (req, res, next) => {
  try {
    const chats = await messageService.getConversations(req.user.id, req.user.role);
    res.status(200).json({ status: 'success', data: { chats } });
  } catch (err) {
    next(err);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const messages = await messageService.getMessages(req.params.chatId);
    res.status(200).json({ status: 'success', data: { messages } });
  } catch (err) {
    next(err);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return next(new AppError('Message text is required', 400));
    
    const message = await messageService.sendMessage(req.params.chatId, req.user.id, text, req.user.role);
    
    // Broadcast message to chat room
    try {
      const io = getIo();
      io.to(`chat_${req.params.chatId}`).emit('newMessage', message);
    } catch (err) {
      console.warn('Socket broadcast failed:', err.message);
    }

    res.status(201).json({ status: 'success', data: { message } });
  } catch (err) {
    next(err);
  }
};
exports.deleteMessage = async (req, res, next) => {
  try {
    const message = await messageService.deleteMessage(req.params.messageId, req.user.id);
    res.status(200).json({ status: 'success', data: { message } });
  } catch (err) {
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    await messageService.markMessagesAsRead(req.params.chatId, req.user.id);
    res.status(200).json({ status: 'success', message: 'Messages marked as read' });
  } catch (err) {
    next(err);
  }
};
