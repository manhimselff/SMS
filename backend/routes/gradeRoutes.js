import express from 'express';
import {
  createGrade,
  getCourseGrades,
  getStudentGrades,
  updateGrade,
  deleteGrade
} from '../controllers/gradeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Create or update grade (Admin, Teacher)
router.post('/', authorize('ADMIN', 'TEACHER'), createGrade);

// Get course grades (Admin, Teacher)
router.get('/course/:courseId', authorize('ADMIN', 'TEACHER'), getCourseGrades);

// Get student grades - report card (Admin, Teacher, Student - own only)
router.get('/student/:studentId', getStudentGrades);

// Update grade (Admin, Teacher)
router.put('/:id', authorize('ADMIN', 'TEACHER'), updateGrade);

// Delete grade (Admin only)
router.delete('/:id', authorize('ADMIN'), deleteGrade);

export default router;
