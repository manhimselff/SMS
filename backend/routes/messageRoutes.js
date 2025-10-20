import express from 'express';
import {
  getConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
  deleteMessage,
  getMessagableUsers
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all conversations
router.get('/conversations', getConversations);

// Get unread message count
router.get('/unread-count', getUnreadCount);

// Get list of users to message
router.get('/users', getMessagableUsers);

// Get messages with specific user
router.get('/:userId', getMessages);

// Send a message
router.post('/', sendMessage);

// Delete a message
router.delete('/:id', deleteMessage);

export default router;
