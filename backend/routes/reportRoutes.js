import express from 'express';
import {
  getSummaryReport,
  getAttendanceReport,
  getGradeReport,
  getTeacherReport
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get summary report (Admin, Teacher)
router.get('/summary', authorize('ADMIN', 'TEACHER'), getSummaryReport);

// Get attendance report (Admin, Teacher)
router.get('/attendance', authorize('ADMIN', 'TEACHER'), getAttendanceReport);

// Get grade report (Admin, Teacher)
router.get('/grades', authorize('ADMIN', 'TEACHER'), getGradeReport);

// Get teacher performance report (Admin, Teacher - own only)
router.get('/teacher/:teacherId', authorize('ADMIN', 'TEACHER'), getTeacherReport);

export default router;
