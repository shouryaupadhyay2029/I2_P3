import mongoose from 'mongoose';
import Project from '../models/Project.js';

// Status mapper utility to convert frontend strings to DB schema enums
const normalizeStatus = (status) => {
  if (!status) return 'planning';
  const s = status.toLowerCase().trim();
  if (s === 'planning') return 'planning';
  if (s === 'active') return 'active';
  if (s === 'completed') return 'completed';
  if (s === 'on hold' || s === 'on-hold') return 'on-hold';
  return null;
};

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
export const createProject = async (req, res, next) => {
  try {
    const { name, description, status, dueDate, members } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Project name is required.' });
    }

    const dbStatus = normalizeStatus(status);
    if (!dbStatus) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    if (!dueDate) {
      return res.status(400).json({ success: false, message: 'Due date is required.' });
    }
    const parsedDate = new Date(dueDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid due date format.' });
    }

    // Members verification
    let memberIds = [];
    if (members) {
      if (!Array.isArray(members)) {
        return res.status(400).json({ success: false, message: 'Members list must be an array.' });
      }
      for (const mId of members) {
        if (!mongoose.Types.ObjectId.isValid(mId)) {
          return res.status(400).json({ success: false, message: `Invalid member ID format: ${mId}` });
        }
        memberIds.push(mId);
      }
    }

    // Create project
    const project = await Project.create({
      name,
      description: description || '',
      status: dbStatus,
      dueDate: parsedDate,
      owner: req.user._id,
      members: memberIds
    });

    res.status(201).json({
      success: true,
      project
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get projects for the current authenticated user
 * @route   GET /api/projects
 * @access  Private
 */
export const getProjects = async (req, res, next) => {
  try {
    const { search, status, sort } = req.query;

    // Filters: user must be owner OR member
    const filter = {
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    };

    // Optional Search query
    if (search && search.trim() !== '') {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      });
    }

    // Optional Status query
    if (status && status !== 'All') {
      const dbStatus = normalizeStatus(status);
      if (dbStatus) {
        filter.status = dbStatus;
      }
    }

    // Sorting
    let sortBy = { createdAt: -1 }; // Default newest first
    if (sort === 'dueDate') {
      sortBy = { dueDate: 1 };
    } else if (sort === 'name') {
      sortBy = { name: 1 };
    }

    const projects = await Project.find(filter)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar')
      .sort(sortBy);

    res.status(200).json({
      success: true,
      projects
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single project by ID
 * @route   GET /api/projects/:id
 * @access  Private
 */
export const getProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing project details
 * @route   PUT /api/projects/:id
 * @access  Private
 */
export const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, status, dueDate, members } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    let project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Authorization: Only owner or admin
    if (project.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not authorized to update this project.' });
    }

    // Normalizations & validations
    const updateData = {};
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ success: false, message: 'Project name cannot be empty.' });
      }
      updateData.name = name;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (status !== undefined) {
      const dbStatus = normalizeStatus(status);
      if (!dbStatus) {
        return res.status(400).json({ success: false, message: 'Invalid status value.' });
      }
      updateData.status = dbStatus;
    }

    if (dueDate !== undefined) {
      const parsedDate = new Date(dueDate);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid due date format.' });
      }
      updateData.dueDate = parsedDate;
    }

    if (members !== undefined) {
      if (!Array.isArray(members)) {
        return res.status(400).json({ success: false, message: 'Members list must be an array.' });
      }
      const memberIds = [];
      for (const mId of members) {
        if (!mongoose.Types.ObjectId.isValid(mId)) {
          return res.status(400).json({ success: false, message: `Invalid member ID format: ${mId}` });
        }
        memberIds.push(mId);
      }
      updateData.members = memberIds;
    }

    project = await Project.findByIdAndUpdate(id, updateData, { new: true })
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar');

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a project
 * @route   DELETE /api/projects/:id
 * @access  Private
 */
export const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid project ID format.' });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Authorization: Only owner or admin
    if (project.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden. You are not authorized to delete this project.' });
    }

    // Check for associated tasks in Task collection (dynamic resolution)
    let hasTasks = false;
    try {
      const TaskModel = mongoose.model('Task');
      const taskCount = await TaskModel.countDocuments({ projectId: id });
      if (taskCount > 0) {
        hasTasks = true;
      }
    } catch (e) {
      // Task model has not been registered yet, meaning no database tasks exist
    }

    if (hasTasks) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete project with associated active tasks.'
      });
    }

    await Project.deleteOne({ _id: id });

    res.status(200).json({
      success: true,
      message: 'Project successfully deleted.'
    });
  } catch (error) {
    next(error);
  }
};
