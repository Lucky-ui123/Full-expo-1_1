const express = require('express');
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/conversations', messageController.getConversations);
router.get('/:chatId', messageController.getMessages);
router.post('/:chatId', messageController.sendMessage);
router.delete('/message/:messageId', messageController.deleteMessage);
router.patch('/:chatId/read', messageController.markAsRead);

module.exports = router;
