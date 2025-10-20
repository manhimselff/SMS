import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        recipientId: req.user.id
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json({
      success: true,
      data: notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching notifications',
      error: error.message
    });
  }
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const count = await prisma.notification.count({
      where: {
        recipientId: req.user.id,
        isRead: false
      }
    });

    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching unread count',
      error: error.message
    });
  }
};

// @desc    Create a notification
// @route   POST /api/notifications
// @access  Private (Admin, Teacher)
export const createNotification = async (req, res) => {
  try {
    const { title, message, recipientId, type } = req.body;

    if (!title || !message || !recipientId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, message, and recipientId'
      });
    }

    // Check if recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: recipientId }
    });

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found'
      });
    }

    const notification = await prisma.notification.create({
      data: {
        title,
        message,
        recipientId,
        senderId: req.user.id,
        type: type || 'GENERAL'
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        recipient: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: notification
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating notification',
      error: error.message
    });
  }
};

// @desc    Create bulk notifications
// @route   POST /api/notifications/bulk
// @access  Private (Admin, Teacher)
export const createBulkNotifications = async (req, res) => {
  try {
    const { title, message, recipientIds, type } = req.body;

    if (!title || !message || !recipientIds || !Array.isArray(recipientIds)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, message, and recipientIds array'
      });
    }

    const notifications = recipientIds.map(recipientId => ({
      title,
      message,
      recipientId,
      senderId: req.user.id,
      type: type || 'GENERAL'
    }));

    const result = await prisma.notification.createMany({
      data: notifications
    });

    res.status(201).json({
      success: true,
      message: `${result.count} notifications created successfully`,
      data: { count: result.count }
    });
  } catch (error) {
    console.error('Create bulk notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating bulk notifications',
      error: error.message
    });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Ensure user can only mark their own notifications as read
    if (notification.recipientId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to mark this notification'
      });
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: updated
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking notification',
      error: error.message
    });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
export const markAllAsRead = async (req, res) => {
  try {
    const result = await prisma.notification.updateMany({
      where: {
        recipientId: req.user.id,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    res.status(200).json({
      success: true,
      message: `${result.count} notifications marked as read`,
      data: { count: result.count }
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error marking notifications',
      error: error.message
    });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Ensure user can only delete their own notifications
    if (notification.recipientId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this notification'
      });
    }

    await prisma.notification.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting notification',
      error: error.message
    });
  }
};
