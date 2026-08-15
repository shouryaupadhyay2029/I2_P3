import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['planning', 'active', 'completed', 'on-hold'],
      default: 'planning'
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required']
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

// Map database lowercase/kebab values to PascalCase/space values expected by frontend UI
projectSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    
    // Normalize status format for Projects.jsx filtering
    if (ret.status === 'planning') {
      ret.status = 'Planning';
    } else if (ret.status === 'active') {
      ret.status = 'Active';
    } else if (ret.status === 'completed') {
      ret.status = 'Completed';
    } else if (ret.status === 'on-hold') {
      ret.status = 'On Hold';
    }

    delete ret.__v;
    return ret;
  }
});

const Project = mongoose.model('Project', projectSchema);

export default Project;
