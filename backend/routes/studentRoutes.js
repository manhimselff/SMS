import express from 'express';
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';
import { protect, isAdmin, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/students - Get all students (Admin, Teacher)
// POST /api/students - Create student (Admin only)
router.route('/')
  .get(authorize('ADMIN', 'TEACHER'), getStudents)
  .post(isAdmin, createStudent);

// GET /api/students/:id - Get single student
// PUT /api/students/:id - Update student (Admin only)
// DELETE /api/students/:id - Delete student (Admin only)
router.route('/:id')
  .get(getStudent)
  .put(isAdmin, updateStudent)
  .delete(isAdmin, deleteStudent);

export default router;
