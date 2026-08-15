import mongoose from 'mongoose';
import TaskComment from '../models/TaskComment.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';

// Helper: Check if user is owner or member of associated project
const checkProjectAccess = async (projectId, userId, userRole) => {
  if (userRole === 'admin') return true;

  const project = await Project.findById(projectId);
  if (!project) return false;

  const isOwner = project.owner.toString() === userId.toString();
  const isMember = project.members.some(m => m.toString() === userId.toString());
  
  return isOwner || isMember;
};

/**
 * @desc    Get comments for a task
 * @route   GET /api/tasks/:id/comments
 * @access  Private
 */
export const getComments = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID format.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Verify user has access to project
    const hasAccess = await checkProjectAccess(task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this task\'s project.' });
    }

    const comments = await TaskComment.find({ task: id })
      .populate('author', 'name email role avatar')
      .sort({ createdAt: 1 }); // Oldest first (timeline order)

    res.status(200).json({
      success: true,
      comments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a comment to a task
 * @route   POST /api/tasks/:id/comments
 * @access  Private
 */
export const createComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content cannot be empty.' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID format.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Verify user has access to project
    const hasAccess = await checkProjectAccess(task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this task\'s project.' });
    }

    const comment = await TaskComment.create({
      task: id,
      author: req.user._id,
      content: content.trim()
    });

    const populatedComment = await TaskComment.findById(comment._id)
      .populate('author', 'name email role avatar');

    res.status(201).json({
      success: true,
      comment: populatedComment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a comment
 * @route   DELETE /api/tasks/:id/comments/:commentId
 * @access  Private
 */
export const deleteComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ success: false, message: 'Invalid identifiers provided.' });
    }

    const comment = await TaskComment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found.' });
    }

    // Authorization: author or admin
    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not authorized to delete this comment.' });
    }

    await TaskComment.deleteOne({ _id: commentId });

    res.status(200).json({
      success: true,
      message: 'Comment successfully deleted.'
    });
  } catch (error) {
    next(error);
  }
};
