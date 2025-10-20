import express from 'express';
import { submitContactForm } from '../controllers/contactController.js';

const router = express.Router();

// Public route - no authentication required
router.post('/', submitContactForm);

export default router;
