import express from 'express';
import {
  getSettings,
  updateSettings
} from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get and update settings
router.route('/')
  .get(getSettings)
  .put(updateSettings);

export default router;
