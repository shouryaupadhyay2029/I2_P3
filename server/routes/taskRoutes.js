import express from 'express';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  updateStatus,
  updatePriority,
  updateSubtask
} from '../controllers/taskController.js';
import {
  getComments,
  createComment,
  deleteComment
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Enforce auth protection for all task/comment endpoints
router.use(protect);

// Tasks CRUD
router.route('/')
  .get(getTasks)
  .post(createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

// Lightweight field updates
router.patch('/:id/status', updateStatus);
router.patch('/:id/priority', updatePriority);
router.patch('/:id/subtasks/:subtaskId', updateSubtask);

// Task comments
router.route('/:id/comments')
  .get(getComments)
  .post(createComment);

router.route('/:id/comments/:commentId')
  .delete(deleteComment);

export default router;
