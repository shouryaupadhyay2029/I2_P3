import React, { useState } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';
import Avatar from '../ui/Avatar';
import StatusBadge from '../ui/StatusBadge';
import PriorityBadge from '../ui/PriorityBadge';
import Button from '../ui/Button';
import { Calendar, User, Tag, CheckSquare, MessageSquare, Clock, Plus, X } from 'lucide-react';
import taskService from '../../services/taskService';

export default function TaskDetailModal({ taskId, isOpen, onClose }) {
  const { 
    tasks, 
    projects, 
    users, 
    updateTaskStatus, 
    updateTaskPriority, 
    addCommentToTask, 
    deleteCommentFromTask,
    toggleSubtask,
    updateTaskDetails,
    currentUser
  } = useWorkspace();

  const [newComment, setNewComment] = useState('');
  const [newTag, setNewTag] = useState('');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchComments = async () => {
      setLoadingComments(true);
      try {
        const res = await taskService.getTaskComments(taskId);
        if (active && res.success) {
          setComments(res.comments || []);
        }
      } catch (err) {
        console.error('Failed to fetch comments:', err.message);
      } finally {
        if (active) {
          setLoadingComments(false);
        }
      }
    };
    if (isOpen && taskId) {
      fetchComments();
    }
    return () => {
      active = false;
    };
  }, [taskId, isOpen]);

  const task = tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const project = projects.find((p) => p.id === task.projectId);
  const assignee = users.find((u) => u.id === task.assigneeId);

  const handleStatusChange = (e) => {
    updateTaskStatus(task.id, e.target.value);
  };

  const handlePriorityChange = (e) => {
    updateTaskPriority(task.id, e.target.value);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (newComment.trim() === '') return;
    try {
      const comment = await addCommentToTask(task.id, newComment.trim());
      if (comment) {
        setComments((prev) => [...prev, comment]);
      }
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment:', err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteCommentFromTask(task.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err.message);
    }
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (newTag.trim() === '' || task.tags.includes(newTag.trim())) return;
    const updatedTags = [...task.tags, newTag.trim()];
    updateTaskDetails(task.id, { tags: updatedTags });
    setNewTag('');
  };

  const handleDescBlur = (e) => {
    updateTaskDetails(task.id, { description: e.target.value });
    setIsEditingDesc(false);
  };

  // Resolve comment usernames
  const getCommenter = (userId) => {
    return users.find((u) => u.id === userId) || { name: 'Unknown User' };
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} size="lg">
      <div className="task-detail-grid">
        
        {/* Main content - Description, subtasks, comments */}
        <div className="task-detail-main">
          {/* Description */}
          <div>
            <h4 className="task-detail-section-title">Description</h4>
            {isEditingDesc ? (
              <textarea
                defaultValue={task.description}
                onBlur={handleDescBlur}
                autoFocus
                className="task-detail-textarea"
              />
            ) : (
              <div 
                onClick={() => setIsEditingDesc(true)}
                className="task-detail-desc-box"
              >
                {task.description || <span style={{ fontStyle: 'italic', color: 'var(--color-text-muted)' }}>No description provided. Click to add details...</span>}
              </div>
            )}
          </div>

          {/* Subtasks checklist */}
          <div>
            <h4 className="task-detail-section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <CheckSquare size={14} style={{ marginRight: '6px' }} />
              <span>Subtasks</span>
            </h4>
            {task.subtasks.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {task.subtasks.map((sub) => (
                  <label 
                    key={sub.id} 
                    className="subtask-label"
                  >
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => toggleSubtask(task.id, sub.id)}
                      className="task-checkbox-input"
                    />
                    <span className={`subtask-title ${sub.completed ? 'completed' : ''}`}>
                      {sub.title}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontStyle: 'italic', margin: 0 }}>No subtasks defined.</p>
            )}
          </div>

          {/* Comments Section */}
          <div style={{ paddingTop: '16px', borderTop: '1px solid var(--color-border-subtle)' }}>
            <h4 className="task-detail-section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <MessageSquare size={14} style={{ marginRight: '6px' }} />
              <span>Discussion ({comments.length})</span>
            </h4>

            {/* Comments list */}
            <div className="comments-list">
              {loadingComments ? (
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', padding: '12px 0' }}>Loading discussion...</div>
              ) : comments.length > 0 ? (
                comments.map((comment) => {
                  const commenter = getCommenter(comment.userId);
                  const isAuthor = currentUser && (currentUser.id === comment.userId || currentUser.role === 'admin');

                  return (
                    <div key={comment.id} className="comment-item">
                      <Avatar name={commenter.name} size="sm" />
                      <div className="comment-bubble" style={{ position: 'relative' }}>
                        <div className="comment-header">
                          <span className="comment-author">{commenter.name}</span>
                          <span className="comment-time">
                            {new Date(comment.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="comment-body" style={{ paddingRight: isAuthor ? '24px' : '0' }}>{comment.text}</p>
                        
                        {isAuthor && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment.id)}
                            style={{
                              position: 'absolute',
                              top: '8px',
                              right: '8px',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              color: 'var(--color-text-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                            title="Delete comment"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontStyle: 'italic', margin: '0 0 12px' }}>No comments yet. Start the discussion!</p>
              )}
            </div>

            {/* New Comment input */}
            <form onSubmit={handleAddComment} className="comment-form">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="comment-input"
              />
              <Button type="submit" size="sm">Send</Button>
            </form>
          </div>
        </div>

        {/* Sidebar content - Status, priority, assignee, due date, project, tags */}
        <div className="task-detail-sidebar">
          {/* Status dropdown */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title">Status</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select
                value={task.status}
                onChange={handleStatusChange}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <StatusBadge status={task.status} />
            </div>
          </div>

          {/* Priority dropdown */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title">Priority</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select
                value={task.priority}
                onChange={handlePriorityChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              <PriorityBadge priority={task.priority} />
            </div>
          </div>

          {/* Project relation */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title">Project</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--landing-accent)' }} />
              <span style={{ fontWeight: 500 }}>{project ? project.name : 'Unassigned'}</span>
            </div>
          </div>

          {/* Assignee */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <User size={12} style={{ marginRight: '4px' }} />
              <span>Assignee</span>
            </label>
            {assignee ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                <Avatar name={assignee.name} size="xs" />
                <span style={{ fontWeight: 500 }}>{assignee.name}</span>
              </div>
            ) : (
              <span style={{ fontStyle: 'italic', color: 'var(--color-text-muted)', fontSize: '12px' }}>Unassigned</span>
            )}
          </div>

          {/* Due date */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <Calendar size={12} style={{ marginRight: '4px' }} />
              <span>Due Date</span>
            </label>
            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'No deadline'}
            </span>
          </div>

          {/* Tags */}
          <div className="detail-sidebar-row">
            <label className="task-detail-section-title" style={{ display: 'flex', alignItems: 'center' }}>
              <Tag size={12} style={{ marginRight: '4px' }} />
              <span>Tags</span>
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
              {task.tags.map((t, idx) => (
                <Badge key={idx} variant="primary">
                  {t}
                </Badge>
              ))}
            </div>
            {/* Tag form */}
            <form onSubmit={handleAddTag} style={{ display: 'flex' }}>
              <input
                type="text"
                placeholder="Add tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '4px 8px', 
                  fontSize: '12px', 
                  border: '1px solid var(--color-border-strong)', 
                  borderRight: 'none', 
                  borderTopLeftRadius: '4px', 
                  borderBottomLeftRadius: '4px', 
                  outline: 'none',
                  backgroundColor: 'var(--color-surface-primary)',
                  color: 'var(--color-text-primary)'
                }}
              />
              <button 
                type="submit" 
                style={{ 
                  padding: '0 8px', 
                  backgroundColor: 'var(--color-surface-secondary)', 
                  border: '1px solid var(--color-border-strong)', 
                  borderTopRightRadius: '4px', 
                  borderBottomRightRadius: '4px', 
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Plus size={12} />
              </button>
            </form>
          </div>
        </div>
        
      </div>
    </Modal>
  );
}
