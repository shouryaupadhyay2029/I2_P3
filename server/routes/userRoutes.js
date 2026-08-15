import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    // Select name, email, role, avatar (id is auto-appended as _id)
    const users = await User.find({}, 'name email role avatar');
    
    res.status(200).json({
      success: true,
      users: users.map(u => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        avatar: u.avatar
      }))
    });
  } catch (error) {
    next(error);
  }
});

export default router;
