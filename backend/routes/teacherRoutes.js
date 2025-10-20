import express from 'express';
import {
  getTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher
} from '../controllers/teacherController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/teachers - Get all teachers (Admin only)
// POST /api/teachers - Create teacher (Admin only)
router.route('/')
  .get(isAdmin, getTeachers)
  .post(isAdmin, createTeacher);

// GET /api/teachers/:id - Get single teacher
// PUT /api/teachers/:id - Update teacher (Admin only)
// DELETE /api/teachers/:id - Delete teacher (Admin only)
router.route('/:id')
  .get(getTeacher)
  .put(isAdmin, updateTeacher)
  .delete(isAdmin, deleteTeacher);

export default router;
