import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all conversations for logged-in user
// @route   GET /api/messages/conversations
// @access  Private
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all messages where user is sender or receiver
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId }
        ]
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            role: true,
            student: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            teacher: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        },
        receiver: {
          select: {
            id: true,
            email: true,
            role: true,
            student: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            teacher: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Group messages by conversation partner
    const conversations = new Map();
    
    messages.forEach(message => {
      const partnerId = message.senderId === userId ? message.receiverId : message.senderId;
      const partner = message.senderId === userId ? message.receiver : message.sender;
      
      if (!conversations.has(partnerId)) {
        conversations.set(partnerId, {
          partnerId,
          partnerName: partner.student 
            ? `${partner.student.firstName} ${partner.student.lastName}`
            : partner.teacher
            ? `${partner.teacher.firstName} ${partner.teacher.lastName}`
            : partner.email,
          partnerRole: partner.role,
          lastMessage: message.content,
          lastMessageTime: message.createdAt,
          unreadCount: 0
        });
      }
      
      // Count unread messages from this partner
      if (message.receiverId === userId && !message.isRead) {
        const conv = conversations.get(partnerId);
        conv.unreadCount++;
      }
    });

    res.status(200).json({
      success: true,
      data: Array.from(conversations.values())
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching conversations',
      error: error.message
    });
  }
};

// @desc    Get messages between two users
// @route   GET /api/messages/:userId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            senderId: currentUserId,
            receiverId: userId
          },
          {
            senderId: userId,
            receiverId: currentUserId
          }
        ]
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            role: true,
            student: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            teacher: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        },
        receiver: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        senderId: userId,
        receiverId: currentUserId,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching messages',
      error: error.message
    });
  }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide receiverId and content'
      });
    }

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId }
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    const message = await prisma.message.create({
      data: {
        senderId: req.user.id,
        receiverId,
        content
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            role: true,
            student: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            teacher: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        },
        receiver: {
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
      message: 'Message sent successfully',
      data: message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending message',
      error: error.message
    });
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
  try {
    const count = await prisma.message.count({
      where: {
        receiverId: req.user.id,
        isRead: false
      }
    });

    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('Get unread message count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching unread count',
      error: error.message
    });
  }
};

// @desc    Delete a message
// @route   DELETE /api/messages/:id
// @access  Private
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await prisma.message.findUnique({
      where: { id }
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // User can only delete messages they sent
    if (message.senderId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this message'
      });
    }

    await prisma.message.delete({
      where: { id }
    });

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting message',
      error: error.message
    });
  }
};

// @desc    Get list of users to message (teachers and students)
// @route   GET /api/messages/users
// @access  Private
export const getMessagableUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        id: {
          not: req.user.id // Exclude current user
        }
      },
      select: {
        id: true,
        email: true,
        role: true,
        student: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        teacher: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        role: 'asc'
      }
    });

    // Format user list
    const formattedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.student 
        ? `${user.student.firstName} ${user.student.lastName}`
        : user.teacher
        ? `${user.teacher.firstName} ${user.teacher.lastName}`
        : user.email
    }));

    res.status(200).json({
      success: true,
      data: formattedUsers
    });
  } catch (error) {
    console.error('Get messagable users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users',
      error: error.message
    });
  }
};
