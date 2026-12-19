import express from 'express';
import { login, getMe, updateCredentials, getStorageStats } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/admin/change-credentials', protect, updateCredentials);
router.get('/admin/storage', protect, getStorageStats);

export default router;
