import express from 'express';
import { protect, isAdmin, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Admin Dashboard
// @route   GET /api/dashboard/admin
// @access  Private/Admin
router.get('/admin', protect, isAdmin, (req, res) => {
  res.json({
    success: true,
    message: 'Welcome, Admin!',
    data: {
      user: req.user,
      dashboardType: 'admin',
      features: ['Manage Users', 'View All Reports', 'System Settings', 'Manage Teachers & Students']
    }
  });
});

// @desc    Teacher Dashboard
// @route   GET /api/dashboard/teacher
// @access  Private/Teacher
router.get('/teacher', protect, authorize('TEACHER'), (req, res) => {
  res.json({
    success: true,
    message: 'Welcome, Teacher!',
    data: {
      user: req.user,
      dashboardType: 'teacher',
      features: ['View Classes', 'Manage Attendance', 'Grade Students', 'View Schedule']
    }
  });
});

// @desc    Student Dashboard
// @route   GET /api/dashboard/student
// @access  Private/Student
router.get('/student', protect, authorize('STUDENT'), (req, res) => {
  res.json({
    success: true,
    message: 'Welcome, Student!',
    data: {
      user: req.user,
      dashboardType: 'student',
      features: ['View Grades', 'Check Attendance', 'View Schedule', 'Submit Assignments']
    }
  });
});

export default router;
