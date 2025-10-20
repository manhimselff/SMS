import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all users (Admin only)
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;

    let whereClause = {
      deletedAt: null // Only get non-deleted users
    };

    if (role) {
      whereClause.role = role;
    }

    if (search) {
      whereClause.OR = [
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        student: {
          select: {
            firstName: true,
            lastName: true,
            phone: true
          }
        },
        teacher: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
            subject: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users',
      error: error.message
    });
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/admin/user/:id/role
// @access  Private (Admin)
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !['ADMIN', 'TEACHER', 'STUDENT'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be ADMIN, TEACHER, or STUDENT'
      });
    }

    // Prevent admins from changing their own role
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own role'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.deletedAt) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update deleted user'
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'USER_ROLE_UPDATE',
        details: `Changed user ${user.email} role from ${user.role} to ${role}`,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user role',
      error: error.message
    });
  }
};

// @desc    Soft delete user (Admin only)
// @route   DELETE /api/admin/user/:id
// @access  Private (Admin)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admins from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.deletedAt) {
      return res.status(400).json({
        success: false,
        message: 'User already deleted'
      });
    }

    // Soft delete
    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'USER_DELETE',
        details: `Deleted user ${user.email} (${user.role})`,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting user',
      error: error.message
    });
  }
};

// @desc    Restore soft-deleted user (Admin only)
// @route   PUT /api/admin/user/:id/restore
// @access  Private (Admin)
export const restoreUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.deletedAt) {
      return res.status(400).json({
        success: false,
        message: 'User is not deleted'
      });
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: null }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'USER_RESTORE',
        details: `Restored user ${user.email}`,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(200).json({
      success: true,
      message: 'User restored successfully'
    });
  } catch (error) {
    console.error('Restore user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error restoring user',
      error: error.message
    });
  }
};

// @desc    Get audit logs (Admin only)
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
export const getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, userId, action } = req.query;
    const skip = (page - 1) * limit;

    let whereClause = {};
    if (userId) whereClause.userId = userId;
    if (action) whereClause.action = { contains: action, mode: 'insensitive' };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: {
          timestamp: 'desc'
        },
        take: parseInt(limit),
        skip: parseInt(skip)
      }),
      prisma.auditLog.count({ where: whereClause })
    ]);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching audit logs',
      error: error.message
    });
  }
};

// @desc    Get system statistics (Admin only)
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getSystemStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalStudents,
      totalTeachers,
      totalClasses,
      totalCourses,
      recentLogins
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ 
        where: { 
          deletedAt: null,
          updatedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        } 
      }),
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.class.count(),
      prisma.course.count(),
      prisma.auditLog.count({
        where: {
          action: 'LOGIN',
          timestamp: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalStudents,
        totalTeachers,
        totalClasses,
        totalCourses,
        recentLogins
      }
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching system statistics',
      error: error.message
    });
  }
};
