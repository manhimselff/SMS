import express from 'express';
import {
  getClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  addStudentToClass,
  removeStudentFromClass
} from '../controllers/classController.js';
import { protect, isAdmin, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/classes - Get all classes (All authenticated users)
// POST /api/classes - Create class (Admin only)
router.route('/')
  .get(getClasses)
  .post(isAdmin, createClass);

// GET /api/classes/:id - Get single class (All authenticated users)
// PUT /api/classes/:id - Update class (Admin only)
// DELETE /api/classes/:id - Delete class (Admin only)
router.route('/:id')
  .get(getClass)
  .put(isAdmin, updateClass)
  .delete(isAdmin, deleteClass);

// POST /api/classes/:id/students - Add student to class (Admin, Teacher)
router.post('/:id/students', authorize('ADMIN', 'TEACHER'), addStudentToClass);

// DELETE /api/classes/:id/students/:studentId - Remove student from class (Admin, Teacher)
router.delete('/:id/students/:studentId', authorize('ADMIN', 'TEACHER'), removeStudentFromClass);

export default router;
