import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get and update profile
router.route('/')
  .get(getProfile)
  .put(updateProfile);

// Change password
router.put('/password', changePassword);

export default router;
