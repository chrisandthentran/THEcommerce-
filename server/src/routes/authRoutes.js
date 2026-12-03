import express from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
} from '../controllers/authController.js';
import { protect, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getMe);

// Demo route to verify the admin guard (to be removed)
router.get('/admin-check', protect, isAdmin, (req, res) => {
  res.json({ message: `hello admin ${req.user.name}` });
});

export default router;
