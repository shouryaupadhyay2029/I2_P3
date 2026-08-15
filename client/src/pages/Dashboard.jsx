import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion } from 'framer-motion';
import { 
  CheckSquare, Loader, AlertTriangle, ArrowUpRight, Plus, 
  Clock, Folder, ArrowRight, Calendar, Inbox
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import StatusBadge from '../components/ui/StatusBadge';
import PriorityBadge from '../components/ui/PriorityBadge';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

export default function Dashboard() {
  const { 
    tasks, 
    projects, 
    activities, 
    users, 
    currentUser, 
    updateTaskStatus, 
    addTask,
    loadingProjects,
    projectsError,
    refreshProjects,
    loadingTasks,
    tasksError,
    refreshTasks
  } = useWorkspace();
  
  const navigate = useNavigate();

  // Modals state
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProject, setNewProject] = useState(projects[0]?.id || '');
  const [newAssignee, setNewAssignee] = useState(users[0]?.id || '');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDueDate, setNewDueDate] = useState('');

  // Calculations normalized to real assignee and status
  const myTasks = tasks.filter((t) => t.assigneeId === currentUser?.id);
  const myActiveTasks = myTasks.filter((t) => t.status !== 'Completed');
  const myTasksCount = myTasks.length;
  const inProgressCount = tasks.filter((t) => t.assigneeId === currentUser?.id && t.status === 'In Progress').length;
  const completedCount = tasks.filter((t) => t.assigneeId === currentUser?.id && t.status === 'Completed').length;

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueCount = tasks.filter(
    (t) => t.assigneeId === currentUser?.id && t.dueDate && t.dueDate.split('T')[0] < todayStr && t.status !== 'Completed'
  ).length;

  // Resolve project name and assignee for task list
  const getProjectName = (projectId) => {
    const proj = projects.find((p) => p.id === projectId);
    return proj ? proj.name : 'Unknown Project';
  };

  // Calculate project statistics (live)
  const getProjectStats = (projId) => {
    const projectTasks = tasks.filter((t) => t.projectId === projId);
    const total = projectTasks.length;
    if (total === 0) return { progress: 0, count: 0 };
    const completed = projectTasks.filter((t) => t.status === 'Completed').length;
    return {
      progress: Math.round((completed / total) * 100),
      count: total
    };
  };

  // Filter and sort upcoming tasks
  const upcomingDeadlines = tasks
    .filter(t => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  // Date formatter for upcoming list
  const formatUpcomingDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = date.getDate();
    const month = date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
    return { day, month };
  };

  // Activity parsing
  const parseActivity = (activity) => {
    const user = users.find(u => u.id === activity.userId) || { name: 'Someone' };
    const isMe = user.id === currentUser?.id;
    const nameStr = isMe ? 'You' : user.name;
    
    let text = activity.text;
    if (text.startsWith(user.name)) {
      text = text.slice(user.name.length).trim();
    }
    
    return {
      user,
      nameStr,
      actionStr: text
    };
  };

  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Sync default options when project/users resolve
  useEffect(() => {
    if (!newProject && projects.length > 0) {
      setNewProject(projects[0].id);
    }
  }, [projects, newProject]);

  useEffect(() => {
    if (!newAssignee && users.length > 0) {
      setNewAssignee(users[0].id);
    }
  }, [users, newAssignee]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (newTitle.trim() === '') return;
    
    setIsCreating(true);
    try {
      await addTask({
        title: newTitle,
        description: newDesc,
        projectId: newProject,
        assigneeId: newAssignee,
        priority: newPriority,
        dueDate: newDueDate || new Date().toISOString().split('T')[0]
      });
      setNewTitle('');
      setNewDesc('');
      setNewDueDate('');
      setIsNewTaskOpen(false);
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setIsCreating(false);
    }
  };

  // Animation variants
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.04
      }
    }
  };

  const pageEntranceVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  // Loading / Error overlays
  if (loadingProjects || loadingTasks) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading dashboard...</span>
      </div>
    );
  }

  if (projectsError || tasksError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load dashboard data.</span>
        <Button onClick={() => { refreshProjects(); refreshTasks(); }} variant="secondary" size="sm">Retry</Button>
      </div>
    );
  }

  return (
    <motion.div 
      className="dashboard"
      initial="hidden"
      animate="visible"
      variants={pageEntranceVariants}
    >
      {/* Workspace Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <div className="dashboard-header-eyebrow">Workspace</div>
          <h1 className="dashboard-header-title">
            Good morning, {currentUser?.name.split(' ')[0]}
          </h1>
          <p className="dashboard-header-desc">
            Here's what's happening across your workspace.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <Button onClick={() => navigate('/projects')} variant="secondary">
            View Projects
          </Button>
          <Button onClick={() => setIsNewTaskOpen(true)}>
            <Plus size={16} className="mr-1" /> New Task
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <motion.div className="dashboard-metrics" variants={containerVariants}>
        {/* Metric block: My Tasks */}
        <motion.div className="metric-block" variants={pageEntranceVariants}>
          <div className="metric-header">
            <span className="metric-label">My Tasks</span>
            <div className="metric-icon-wrapper">
              <CheckSquare size={14} />
            </div>
          </div>
          <h2 className="metric-value">{myTasksCount}</h2>
          <p className="metric-desc">Active tasks assigned to you</p>
        </motion.div>

        {/* Metric block: In Progress */}
        <motion.div className="metric-block" variants={pageEntranceVariants}>
          <div className="metric-header">
            <span className="metric-label">In Progress</span>
            <div className="metric-icon-wrapper blue-theme">
              <Loader size={14} className="animate-spin-slow" />
            </div>
          </div>
          <h2 className="metric-value">{inProgressCount}</h2>
          <p className="metric-desc">Tasks currently in progress</p>
        </motion.div>

        {/* Metric block: Completed */}
        <motion.div className="metric-block" variants={pageEntranceVariants}>
          <div className="metric-header">
            <span className="metric-label">Completed</span>
            <div className="metric-icon-wrapper emerald-theme">
              <CheckSquare size={14} />
            </div>
          </div>
          <h2 className="metric-value">{completedCount}</h2>
          <p className="metric-desc">Tasks marked as done</p>
        </motion.div>

        {/* Metric block: Overdue */}
        <motion.div className="metric-block" variants={pageEntranceVariants}>
          <div className="metric-header">
            <span className="metric-label">Overdue</span>
            <div className="metric-icon-wrapper red-theme">
              <AlertTriangle size={14} />
            </div>
          </div>
          <h2 className="metric-value">{overdueCount}</h2>
          <p className="metric-desc">Passed deadlines incomplete</p>
        </motion.div>
      </motion.div>

      {/* Main Grid Content */}
      <div className="dashboard-content">
        {/* Left Column: My Work & Projects Progress */}
        <div className="dashboard-main">
          {/* Section: My Work */}
          <div className="dashboard-section">
            <div className="dashboard-section-header">
              <div>
                <h2 className="dashboard-section-title">My Work</h2>
                <p className="dashboard-section-subtitle">Tasks currently requiring your attention.</p>
              </div>
              <a href="/tasks" className="dashboard-section-link">
                <span>View all</span>
                <ArrowUpRight size={13} />
              </a>
            </div>

            <div className="task-list">
              {myActiveTasks.length > 0 ? (
                myActiveTasks.map((task) => (
                  <div 
                    key={task.id} 
                    className="task-row"
                    onClick={() => setSelectedTaskId(task.id)}
                  >
                    <div className="task-row-left">
                      <div className="task-checkbox-wrapper" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={task.status === 'Completed'}
                          onChange={(e) => {
                            updateTaskStatus(task.id, e.target.checked ? 'Completed' : 'Todo');
                          }}
                          className="task-checkbox"
                        />
                      </div>
                      <div className="task-row-details">
                        <p className="task-row-title">{task.title}</p>
                        <div className="task-row-meta">
                          <span>{getProjectName(task.projectId)}</span>
                          <span className="task-row-meta-separator">•</span>
                          <span>Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="task-row-right" onClick={(e) => e.stopPropagation()}>
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <EmptyState 
                    title="No tasks yet." 
                    description="Create your first task to start tracking work." 
                  />
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Button onClick={() => setIsNewTaskOpen(true)} variant="secondary" size="sm">
                      Create a task
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section: Project Workspace */}
          <div className="dashboard-section">
            <div className="dashboard-section-header">
              <div>
                <h2 className="dashboard-section-title">Project Progress</h2>
                <p className="dashboard-section-subtitle">Real-time status of workspace folders.</p>
              </div>
              <a href="/projects" className="dashboard-section-link">
                <span>All Projects</span>
                <ArrowUpRight size={13} />
              </a>
            </div>

            <div className="projects-grid">
              {projects.slice(0, 4).map((project) => {
                const stats = getProjectStats(project.id);
                const projectMembers = project.members.map(mId => users.find(u => u.id === mId)).filter(Boolean);
                
                return (
                  <div key={project.id} className="project-card">
                    <div className="project-card-header">
                      <h3 className="project-card-title">{project.name}</h3>
                      <p className="project-card-desc">{project.description}</p>
                    </div>
                    
                    <div className="project-card-footer">
                      <div>
                        <div className="project-progress-label">
                          <span>Progress</span>
                          <span>{stats.progress}%</span>
                        </div>
                        <div className="project-progress-bar-thin">
                          <motion.div 
                            className="project-progress-bar-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${stats.progress}%` }}
                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                      </div>

                      <div className="project-card-meta">
                        <span className="project-task-count">
                          {stats.count} {stats.count === 1 ? 'task' : 'tasks'}
                        </span>
                        <div className="avatars-overlap-list">
                          {projectMembers.map((member) => (
                            <div key={member.id} className="avatar-overlap-item">
                              <Avatar name={member.name} size="xs" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity & Upcoming */}
        <div className="dashboard-sidebar">
          {/* Section: Recent Activity */}
          <div className="dashboard-section">
            <div className="dashboard-section-header">
              <h2 className="dashboard-section-title">Recent Activity</h2>
            </div>

            <div className="activity-timeline">
              {activities.slice(0, 5).map((activity, idx) => {
                const parsed = parseActivity(activity);
                return (
                  <div key={activity.id} className="activity-item">
                    {idx !== activities.slice(0, 5).length - 1 && (
                      <div className="activity-connector" />
                    )}
                    <div className="activity-item-avatar">
                      <Avatar name={parsed.user.name} size="sm" />
                    </div>
                    <div className="activity-item-body">
                      <p className="activity-item-text">
                        <strong>{parsed.nameStr}</strong> {parsed.actionStr}
                      </p>
                      <span className="activity-item-time">{activity.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Upcoming Deadlines */}
          <div className="dashboard-section">
            <div className="dashboard-section-header">
              <h2 className="dashboard-section-title">Upcoming</h2>
            </div>

            <div className="upcoming-list">
              {upcomingDeadlines.length > 0 ? (
                upcomingDeadlines.map((task) => {
                  const { day, month } = formatUpcomingDate(task.dueDate);
                  return (
                    <div key={task.id} className="upcoming-item">
                      <div className="upcoming-date-badge">
                        <span className="upcoming-date-day">{day}</span>
                        <span className="upcoming-date-month">{month}</span>
                      </div>
                      <div className="upcoming-item-details">
                        <h4 className="upcoming-item-title">{task.title}</h4>
                        <span className="upcoming-item-project">{getProjectName(task.projectId)}</span>
                      </div>
                      <div className="upcoming-item-badge">
                        <PriorityBadge priority={task.priority} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState title="No upcoming tasks" description="No deadlines left this week." />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task detail modal connection */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          isOpen={!!selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}

      {/* New Task Creator Modal */}
      <Modal isOpen={isNewTaskOpen} onClose={() => setIsNewTaskOpen(false)} title="Create New Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Task Title"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Implement API route validations"
          />

          <div>
            <label className="form-label">Description</label>
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Provide a detailed description of the task details..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                backgroundColor: 'var(--color-surface-primary)',
                color: 'var(--color-text-primary)',
                resize: 'vertical',
                minHeight: '80px',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="form-label">Project</label>
              <select
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid var(--color-border-strong)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  backgroundColor: 'var(--color-surface-primary)',
                  color: 'var(--color-text-primary)',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Assignee</label>
              <select
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid var(--color-border-strong)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  backgroundColor: 'var(--color-surface-primary)',
                  color: 'var(--color-text-primary)',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="form-label">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid var(--color-border-strong)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  backgroundColor: 'var(--color-surface-primary)',
                  color: 'var(--color-text-primary)',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <Input
              type="date"
              label="Due Date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
            />
          </div>

          {createError && (
            <div style={{ color: '#EF4444', fontSize: '12px', fontWeight: 500 }}>{createError}</div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-border-subtle)' }}>
            <Button type="button" variant="secondary" onClick={() => setIsNewTaskOpen(false)} disabled={isCreating}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
