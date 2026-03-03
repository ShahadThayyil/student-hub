const express = require('express');
const router = express.Router();
const {
  getOrCreateConversation, getConversations, getMessages,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.post('/conversation', protect, getOrCreateConversation);
router.get('/conversations', protect, getConversations);
router.get('/messages/:conversationId', protect, getMessages);

module.exports = router;