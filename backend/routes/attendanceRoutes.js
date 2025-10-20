import express from 'express';
import {
  markAttendance,
  getClassAttendance,
  getStudentAttendance,
  getClassAttendanceStats,
  deleteAttendance
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Mark attendance (Admin, Teacher)
router.post('/', authorize('ADMIN', 'TEACHER'), markAttendance);

// Get class attendance (Admin, Teacher)
router.get('/class/:classId', authorize('ADMIN', 'TEACHER'), getClassAttendance);

// Get class attendance statistics (Admin, Teacher)
router.get('/class/:classId/stats', authorize('ADMIN', 'TEACHER'), getClassAttendanceStats);

// Get student attendance (Admin, Teacher, Student - own only)
router.get('/student/:studentId', getStudentAttendance);

// Delete attendance record (Admin, Teacher)
router.delete('/:id', authorize('ADMIN', 'TEACHER'), deleteAttendance);

export default router;
