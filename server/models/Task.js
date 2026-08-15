import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

// Enforce unique id for subtasks in toJSON
subtaskSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    return ret;
  }
});

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Associated project is required']
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'completed'],
      default: 'todo'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    dueDate: {
      type: Date
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    subtasks: [subtaskSchema]
  },
  {
    timestamps: true
  }
);

// Indexes
taskSchema.index({ project: 1 });
taskSchema.index({ assignee: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ creator: 1 });

// toJSON transform mapping Mongoose refs to frontend structure
taskSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    
    // Map object properties to strings for frontend compatibility
    ret.projectId = ret.project ? (ret.project._id || ret.project).toString() : null;
    ret.assigneeId = ret.assignee ? (ret.assignee._id || ret.assignee).toString() : null;
    ret.creatorId = ret.creator ? (ret.creator._id || ret.creator).toString() : null;

    // Convert subtasks _id to id
    if (ret.subtasks) {
      ret.subtasks = ret.subtasks.map(sub => {
        sub.id = sub._id;
        return sub;
      });
    }

    // Convert Mongoose lowercase enums to PascalCase expected by UI
    if (ret.status === 'todo') {
      ret.status = 'Todo';
    } else if (ret.status === 'in-progress') {
      ret.status = 'In Progress';
    } else if (ret.status === 'completed') {
      ret.status = 'Completed';
    }

    if (ret.priority === 'low') {
      ret.priority = 'Low';
    } else if (ret.priority === 'medium') {
      ret.priority = 'Medium';
    } else if (ret.priority === 'high') {
      ret.priority = 'High';
    }

    delete ret.__v;
    return ret;
  }
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
