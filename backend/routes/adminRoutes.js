import express from 'express';
import {
  getAllUsers,
  updateUserRole,
  deleteUser,
  restoreUser,
  getAuditLogs,
  getSystemStats
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('ADMIN'));

// User management
router.get('/users', getAllUsers);
router.put('/user/:id/role', updateUserRole);
router.delete('/user/:id', deleteUser);
router.put('/user/:id/restore', restoreUser);

// Audit logs
router.get('/audit-logs', getAuditLogs);

// System statistics
router.get('/stats', getSystemStats);

export default router;
