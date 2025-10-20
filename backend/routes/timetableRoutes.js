import express from 'express';
import {
  getAllTimetable,
  getClassTimetable,
  getTeacherTimetable,
  createTimetable,
  updateTimetable,
  deleteTimetable
} from '../controllers/timetableController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all timetable entries (with filters)
router.get('/', getAllTimetable);

// Get timetable for specific class
router.get('/class/:classId', getClassTimetable);

// Get timetable for specific teacher
router.get('/teacher/:teacherId', getTeacherTimetable);

// Create timetable entry (Admin only)
router.post('/', authorize('ADMIN'), createTimetable);

// Update timetable entry (Admin only)
router.put('/:id', authorize('ADMIN'), updateTimetable);

// Delete timetable entry (Admin only)
router.delete('/:id', authorize('ADMIN'), deleteTimetable);

export default router;
