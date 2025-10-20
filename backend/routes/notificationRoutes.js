import express from 'express';
import {
  getNotifications,
  getUnreadCount,
  createNotification,
  createBulkNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all notifications for logged-in user
router.get('/', getNotifications);

// Get unread notification count
router.get('/unread-count', getUnreadCount);

// Create notification (Admin, Teacher)
router.post('/', authorize('ADMIN', 'TEACHER'), createNotification);

// Create bulk notifications (Admin, Teacher)
router.post('/bulk', authorize('ADMIN', 'TEACHER'), createBulkNotifications);

// Mark all as read
router.put('/read-all', markAllAsRead);

// Mark specific notification as read
router.put('/:id/read', markAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

export default router;
