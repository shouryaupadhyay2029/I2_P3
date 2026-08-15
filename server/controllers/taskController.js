import mongoose from 'mongoose';
import Task from '../models/Task.js';
import Project from '../models/Project.js';

// Status mapper utility to convert frontend strings to DB schema enums
const normalizeStatus = (status) => {
  if (!status) return 'todo';
  const s = status.toLowerCase().trim();
  if (s === 'todo') return 'todo';
  if (s === 'in progress' || s === 'in-progress') return 'in-progress';
  if (s === 'completed' || s === 'done') return 'completed';
  return null;
};

// Priority mapper utility to convert frontend strings to DB schema enums
const normalizePriority = (priority) => {
  if (!priority) return 'medium';
  const p = priority.toLowerCase().trim();
  if (p === 'low') return 'low';
  if (p === 'medium') return 'medium';
  if (p === 'high') return 'high';
  return null;
};

// Helper: Check if user is owner or member of target project
const checkProjectAccess = async (projectId, userId, userRole) => {
  if (userRole === 'admin') return true;

  const project = await Project.findById(projectId);
  if (!project) return false;

  const isOwner = project.owner.toString() === userId.toString();
  const isMember = project.members.some(m => m.toString() === userId.toString());
  
  return isOwner || isMember;
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (req, res, next) => {
  try {
    const { title, description, projectId, assigneeId, priority, status, dueDate, tags, subtasks } = req.body;

    // Validate name and project relation
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Task title is required.' });
    }
    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ success: false, message: 'Valid project ID is required.' });
    }

    // Verify user has access to the project
    const hasAccess = await checkProjectAccess(projectId, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to the target project.' });
    }

    // Check assignee ID validation
    let dbAssignee = undefined;
    if (assigneeId) {
      if (!mongoose.Types.ObjectId.isValid(assigneeId)) {
        return res.status(400).json({ success: false, message: 'Invalid assignee ID format.' });
      }
      dbAssignee = assigneeId;
    }

    const dbStatus = normalizeStatus(status) || 'todo';
    const dbPriority = normalizePriority(priority) || 'medium';

    let parsedDueDate = undefined;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid due date format.' });
      }
    }

    let parsedSubtasks = [];
    if (subtasks) {
      if (!Array.isArray(subtasks)) {
        return res.status(400).json({ success: false, message: 'Subtasks must be an array.' });
      }
      parsedSubtasks = subtasks.map(sub => ({
        title: typeof sub === 'string' ? sub : sub.title,
        completed: typeof sub === 'string' ? false : !!sub.completed
      }));
    }

    const task = await Task.create({
      title,
      description: description || '',
      project: projectId,
      assignee: dbAssignee,
      creator: req.user._id,
      status: dbStatus,
      priority: dbPriority,
      dueDate: parsedDueDate,
      tags: tags || [],
      subtasks: parsedSubtasks
    });

    const populatedTask = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    res.status(201).json({
      success: true,
      task: populatedTask
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks with optional filters
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = async (req, res, next) => {
  try {
    const { project, assignee, status, priority, search, sort } = req.query;

    const query = {};

    // 1. Resolve projects current user has access to
    if (req.user.role !== 'admin') {
      const allowedProjects = await Project.find({
        $or: [
          { owner: req.user._id },
          { members: req.user._id }
        ]
      }, '_id');
      const projectIds = allowedProjects.map(p => p._id);
      query.project = { $in: projectIds };
    }

    // 2. Filter on specific project
    if (project) {
      if (!mongoose.Types.ObjectId.isValid(project)) {
        return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
      }
      // If not admin, check if selected project is in allowed list
      if (req.user.role !== 'admin') {
        const isAllowed = query.project.$in.some(id => id.toString() === project.toString());
        if (!isAllowed) {
          return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this project.' });
        }
      }
      query.project = project;
    }

    // 3. Filter on assignee
    if (assignee) {
      if (assignee === 'unassigned') {
        query.assignee = { $exists: false };
      } else {
        if (!mongoose.Types.ObjectId.isValid(assignee)) {
          return res.status(400).json({ success: false, message: 'Invalid assignee ID format.' });
        }
        query.assignee = assignee;
      }
    }

    // 4. Filter on status
    if (status && status !== 'All') {
      const dbStatus = normalizeStatus(status);
      if (dbStatus) query.status = dbStatus;
    }

    // 5. Filter on priority
    if (priority && priority !== 'All') {
      const dbPriority = normalizePriority(priority);
      if (dbPriority) query.priority = dbPriority;
    }

    // 6. Search query
    if (search && search.trim() !== '') {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ]
      });
    }

    // 7. Sorting
    let sortBy = { createdAt: -1 }; // Default newest first
    if (sort === 'dueDate') {
      sortBy = { dueDate: 1 };
    } else if (sort === 'priority') {
      // Map priority in sorting query? Custom Mongoose collation or sorting string mapping
      sortBy = { priority: 1 };
    } else if (sort === 'recentlyCreated') {
      sortBy = { createdAt: -1 };
    }

    const tasks = await Task.find(query)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar')
      .sort(sortBy);

    res.status(200).json({
      success: true,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get task detail by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID format.' });
    }

    const task = await Task.findById(id)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Validate project access permissions
    const hasAccess = await checkProjectAccess(task.project._id || task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this task.' });
    }

    res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task details
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, projectId, assigneeId, priority, status, dueDate, tags, subtasks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID format.' });
    }

    let task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Authorization check: creator, project owner, or admin
    const project = await Project.findById(task.project);
    const isOwner = project && project.owner.toString() === req.user._id.toString();
    const isCreator = task.creator.toString() === req.user._id.toString();

    if (!isCreator && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not authorized to update this task.' });
    }

    const updateData = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: 'Task title cannot be empty.' });
      }
      updateData.title = title;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    // If project is changing, check access to new project
    if (projectId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
      }
      const hasAccess = await checkProjectAccess(projectId, req.user._id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to the target project.' });
      }
      updateData.project = projectId;
    }

    if (assigneeId !== undefined) {
      if (assigneeId === null || assigneeId === '') {
        updateData.assignee = null;
      } else {
        if (!mongoose.Types.ObjectId.isValid(assigneeId)) {
          return res.status(400).json({ success: false, message: 'Invalid assignee ID format.' });
        }
        updateData.assignee = assigneeId;
      }
    }

    if (status !== undefined) {
      const dbStatus = normalizeStatus(status);
      if (!dbStatus) {
        return res.status(400).json({ success: false, message: 'Invalid status value.' });
      }
      updateData.status = dbStatus;
    }

    if (priority !== undefined) {
      const dbPriority = normalizePriority(priority);
      if (!dbPriority) {
        return res.status(400).json({ success: false, message: 'Invalid priority value.' });
      }
      updateData.priority = dbPriority;
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        updateData.dueDate = null;
      } else {
        const parsedDate = new Date(dueDate);
        if (isNaN(parsedDate.getTime())) {
          return res.status(400).json({ success: false, message: 'Invalid due date format.' });
        }
        updateData.dueDate = parsedDate;
      }
    }

    if (tags !== undefined) {
      updateData.tags = tags;
    }

    if (subtasks !== undefined) {
      if (!Array.isArray(subtasks)) {
        return res.status(400).json({ success: false, message: 'Subtasks must be an array.' });
      }
      updateData.subtasks = subtasks.map(sub => ({
        title: sub.title,
        completed: !!sub.completed,
        _id: sub.id || sub._id || new mongoose.Types.ObjectId()
      }));
    }

    task = await Task.findByIdAndUpdate(id, updateData, { new: true })
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID format.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Authorization check: creator, project owner, or admin
    const project = await Project.findById(task.project);
    const isOwner = project && project.owner.toString() === req.user._id.toString();
    const isCreator = task.creator.toString() === req.user._id.toString();

    if (!isCreator && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not authorized to delete this task.' });
    }

    // Also delete any comments associated with the task
    try {
      const TaskCommentModel = mongoose.model('TaskComment');
      await TaskCommentModel.deleteMany({ task: id });
    } catch (e) {
      // Model not loaded yet, meaning no comment collections exist
    }

    await Task.deleteOne({ _id: id });

    res.status(200).json({
      success: true,
      message: 'Task successfully deleted.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lightweight status update PATCH handler
 * @route   PATCH /api/tasks/:id/status
 * @access  Private
 */
export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const dbStatus = normalizeStatus(status);
    if (!dbStatus) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    let task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Project membership access check
    const hasAccess = await checkProjectAccess(task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this project.' });
    }

    task.status = dbStatus;
    await task.save();

    const populatedTask = await Task.findById(id)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    res.status(200).json({
      success: true,
      task: populatedTask
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lightweight priority update PATCH handler
 * @route   PATCH /api/tasks/:id/priority
 * @access  Private
 */
export const updatePriority = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { priority } = req.body;

    const dbPriority = normalizePriority(priority);
    if (!dbPriority) {
      return res.status(400).json({ success: false, message: 'Invalid priority value.' });
    }

    let task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Project membership access check
    const hasAccess = await checkProjectAccess(task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this project.' });
    }

    task.priority = dbPriority;
    await task.save();

    const populatedTask = await Task.findById(id)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    res.status(200).json({
      success: true,
      task: populatedTask
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lightweight subtask status update PATCH handler
 * @route   PATCH /api/tasks/:id/subtasks/:subtaskId
 * @access  Private
 */
export const updateSubtask = async (req, res, next) => {
  try {
    const { id, subtaskId } = req.params;
    const { completed } = req.body;

    if (completed === undefined) {
      return res.status(400).json({ success: false, message: 'Completed property is required.' });
    }

    let task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Project membership access check
    const hasAccess = await checkProjectAccess(task.project, req.user._id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not have access to this project.' });
    }

    const subtask = task.subtasks.id(subtaskId);
    if (!subtask) {
      return res.status(404).json({ success: false, message: 'Subtask not found.' });
    }

    subtask.completed = !!completed;
    await task.save();

    const populatedTask = await Task.findById(id)
      .populate('project', 'name')
      .populate('assignee', 'name email role avatar')
      .populate('creator', 'name avatar');

    res.status(200).json({
      success: true,
      task: populatedTask
    });
  } catch (error) {
    next(error);
  }
};
