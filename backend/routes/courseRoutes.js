import express from 'express';
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse
} from '../controllers/courseController.js';
import { protect, isAdmin, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/courses - Get all courses (All authenticated users)
// POST /api/courses - Create course (Admin, Teacher)
router.route('/')
  .get(getCourses)
  .post(authorize('ADMIN', 'TEACHER'), createCourse);

// GET /api/courses/:id - Get single course (All authenticated users)
// PUT /api/courses/:id - Update course (Admin, Teacher)
// DELETE /api/courses/:id - Delete course (Admin only)
router.route('/:id')
  .get(getCourse)
  .put(authorize('ADMIN', 'TEACHER'), updateCourse)
  .delete(isAdmin, deleteCourse);

export default router;
