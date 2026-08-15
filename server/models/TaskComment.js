import mongoose from 'mongoose';

const taskCommentSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: [true, 'Comment content cannot be empty'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Map Mongoose schema outputs to match variables expected by frontend task bubble components
taskCommentSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.userId = ret.author ? (ret.author._id || ret.author).toString() : null;
    ret.text = ret.content;
    ret.timestamp = ret.createdAt;

    delete ret.__v;
    return ret;
  }
});

const TaskComment = mongoose.model('TaskComment', taskCommentSchema);

export default TaskComment;
