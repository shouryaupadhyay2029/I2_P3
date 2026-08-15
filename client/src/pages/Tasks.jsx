import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Plus, ArrowUpDown, X, CheckSquare, 
  Layers, User, Calendar, Tag, Filter, Clock
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import StatusBadge from '../components/ui/StatusBadge';
import PriorityBadge from '../components/ui/PriorityBadge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import Modal from '../components/ui/Modal';

export default function Tasks() {
  const { 
    tasks, 
    projects, 
    users, 
    addTask, 
    updateTaskStatus,
    loadingTasks,
    tasksError,
    refreshTasks
  } = useWorkspace();

  useEffect(() => {
    refreshTasks();
  }, [refreshTasks]);

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterAssignee, setFilterAssignee] = useState('All');
  const [filterProject, setFilterProject] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate'); // dueDate, priority, recentlyCreated
  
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
  const [newTagsInput, setNewTagsInput] = useState('');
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

  // Helper resolvers
  const getProjectName = (projectId) => {
    const p = projects.find((proj) => proj.id === projectId);
    return p ? p.name : 'Unknown Project';
  };

  const getAssignee = (assigneeId) => {
    return users.find((u) => u.id === assigneeId);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (newTitle.trim() === '') return;
    
    const tagsArray = newTagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(Boolean);

    setIsCreating(true);
    try {
      await addTask({
        title: newTitle,
        description: newDesc,
        projectId: newProject,
        assigneeId: newAssignee,
        priority: newPriority,
        dueDate: newDueDate || new Date().toISOString().split('T')[0],
        tags: tagsArray
      });

      setNewTitle('');
      setNewDesc('');
      setNewTagsInput('');
      setNewDueDate('');
      setIsNewTaskOpen(false);
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setFilterStatus('All');
    setFilterPriority('All');
    setFilterAssignee('All');
    setFilterProject('All');
  };

  const isFilterActive = 
    search !== '' || 
    filterStatus !== 'All' || 
    filterPriority !== 'All' || 
    filterAssignee !== 'All' || 
    filterProject !== 'All';

  // Date styling resolver
  const getDueDateClass = (dueDateStr, status) => {
    if (status === 'Completed' || !dueDateStr) return 'task-due-cell';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateStr);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return 'task-due-cell overdue';
    } else if (diffDays <= 2) {
      return 'task-due-cell due-soon';
    }
    return 'task-due-cell';
  };

  // Filter & Sort Logic
  const filteredTasks = tasks
    .filter((task) => {
      const matchSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                          task.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'All' || task.status === filterStatus;
      const matchPriority = filterPriority === 'All' || task.priority === filterPriority;
      const matchAssignee = filterAssignee === 'All' || task.assigneeId === filterAssignee;
      const matchProject = filterProject === 'All' || task.projectId === filterProject;
      return matchSearch && matchStatus && matchPriority && matchAssignee && matchProject;
    })
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'priority') {
        const priorities = { High: 3, Medium: 2, Low: 1 };
        return priorities[b.priority] - priorities[a.priority];
      }
      if (sortBy === 'recentlyCreated') {
        return b.id.localeCompare(a.id);
      }
      return 0;
    });

  // Animation settings
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const listVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.03
      }
    }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
    }
  };

  // Loading / Error states
  if (loadingTasks) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading tasks...</span>
      </div>
    );
  }

  if (tasksError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load tasks.</span>
        <Button onClick={refreshTasks} variant="secondary" size="sm">Retry</Button>
      </div>
    );
  }

  return (
    <motion.div 
      className="tasks-page"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <div className="tasks-header">
        <div className="tasks-header-details">
          <h1 className="tasks-header-title">My Tasks</h1>
          <p className="tasks-header-desc">Manage your work, priorities, and deadlines from one place.</p>
        </div>
        <Button onClick={() => setIsNewTaskOpen(true)}>
          <Plus size={16} className="mr-1" /> New Task
        </Button>
      </div>

      {/* Polished Toolbar */}
      <div className="tasks-toolbar">
        <div className="tasks-toolbar-top">
          {/* Search */}
          <div className="tasks-search-wrapper">
            <Search size={14} className="tasks-search-icon" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="tasks-search-input"
            />
          </div>

          {/* Filters Select row */}
          <div className="tasks-filters">
            {/* Status */}
            <div className="tasks-filter-group">
              <span className="tasks-filter-label">Status</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="tasks-filter-select"
              >
                <option value="All">All</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Project */}
            <div className="tasks-filter-group">
              <span className="tasks-filter-label">Project</span>
              <select
                value={filterProject}
                onChange={(e) => setFilterProject(e.target.value)}
                className="tasks-filter-select"
              >
                <option value="All">All</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="tasks-filter-group">
              <span className="tasks-filter-label">Priority</span>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="tasks-filter-select"
              >
                <option value="All">All</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Assignee */}
            <div className="tasks-filter-group">
              <span className="tasks-filter-label">Assignee</span>
              <select
                value={filterAssignee}
                onChange={(e) => setFilterAssignee(e.target.value)}
                className="tasks-filter-select"
              >
                <option value="All">All</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            {/* Sorting */}
            <div className="tasks-filter-group">
              <span className="tasks-filter-label flex items-center">
                <ArrowUpDown size={11} className="mr-1" /> Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="tasks-filter-select"
              >
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
                <option value="recentlyCreated">Recently Created</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Summary Bar */}
        <AnimatePresence>
          {isFilterActive && (
            <motion.div 
              className="active-filters-bar"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="active-filters-chips">
                <span className="active-filter-label">Active Filters:</span>
                
                {search && (
                  <span className="filter-chip">
                    Search: "{search}"
                    <span onClick={() => setSearch('')} className="filter-chip-remove"><X size={12} /></span>
                  </span>
                )}
                {filterStatus !== 'All' && (
                  <span className="filter-chip">
                    Status: {filterStatus}
                    <span onClick={() => setFilterStatus('All')} className="filter-chip-remove"><X size={12} /></span>
                  </span>
                )}
                {filterProject !== 'All' && (
                  <span className="filter-chip">
                    Project: {getProjectName(filterProject)}
                    <span onClick={() => setFilterProject('All')} className="filter-chip-remove"><X size={12} /></span>
                  </span>
                )}
                {filterPriority !== 'All' && (
                  <span className="filter-chip">
                    Priority: {filterPriority}
                    <span onClick={() => setFilterPriority('All')} className="filter-chip-remove"><X size={12} /></span>
                  </span>
                )}
                {filterAssignee !== 'All' && (
                  <span className="filter-chip">
                    Assignee: {getAssignee(filterAssignee)?.name.split(' ')[0]}
                    <span onClick={() => setFilterAssignee('All')} className="filter-chip-remove"><X size={12} /></span>
                  </span>
                )}
              </div>
              <button onClick={handleClearFilters} className="clear-filters-btn">
                Clear Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Task List container */}
      <div className="tasks-list-container">
        {loadingTasks ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '12px' }}>
            <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading tasks...</span>
          </div>
        ) : tasksError ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load tasks.</span>
            <Button onClick={() => refreshTasks()} variant="secondary" size="sm">Retry</Button>
          </div>
        ) : filteredTasks.length > 0 ? (
          <motion.table 
            className="tasks-table"
            initial="hidden"
            animate="visible"
            variants={listVariants}
          >
            <thead className="tasks-table-thead">
              <tr>
                <th className="tasks-table-th tasks-table-td-checkbox">Done</th>
                <th className="tasks-table-th">Task</th>
                <th className="tasks-table-th">Project</th>
                <th className="tasks-table-th">Assignee</th>
                <th className="tasks-table-th">Priority</th>
                <th className="tasks-table-th">Due Date</th>
                <th className="tasks-table-th">Status</th>
              </tr>
            </thead>
            <tbody className="tasks-table-tbody">
              {filteredTasks.map((task) => {
                const assignee = getAssignee(task.assigneeId);
                const isCompleted = task.status === 'Completed';
                
                return (
                  <motion.tr
                    key={task.id}
                    variants={rowVariants}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`tasks-table-tr ${isCompleted ? 'completed' : ''}`}
                    whileHover={prefersReducedMotion ? {} : { scale: 1.002, x: 2 }}
                    transition={{ duration: 0.15 }}
                  >
                    {/* Checkbox */}
                    <td className="tasks-table-td tasks-table-td-checkbox" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={(e) => {
                          updateTaskStatus(task.id, e.target.checked ? 'Completed' : 'Todo');
                        }}
                        className="task-checkbox-input"
                      />
                    </td>
                    
                    {/* Title */}
                    <td className="tasks-table-td task-title-cell">
                      <span className="task-title-text">{task.title}</span>
                    </td>
                    
                    {/* Project */}
                    <td className="tasks-table-td task-project-cell">
                      <span>{getProjectName(task.projectId)}</span>
                    </td>
                    
                    {/* Assignees */}
                    <td className="tasks-table-td tasks-table-td-assignee">
                      <div className="task-assignees-list">
                        {assignee ? (
                          <Avatar name={assignee.name} size="xs" />
                        ) : (
                          <span style={{ fontStyle: 'italic', fontSize: '11px', color: 'var(--color-text-muted)' }}>None</span>
                        )}
                      </div>
                    </td>
                    
                    {/* Priority */}
                    <td className="tasks-table-td tasks-table-td-priority">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    
                    {/* Due date */}
                    <td className={`tasks-table-td ${getDueDateClass(task.dueDate, task.status)}`}>
                      <span>
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        }) : 'No deadline'}
                      </span>
                    </td>
                    
                    {/* Status */}
                    <td className="tasks-table-td tasks-table-td-status">
                      <StatusBadge status={task.status} />
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </motion.table>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '32px 0' }}>
            <EmptyState 
              title="No tasks found." 
              description="Create a task to start tracking work." 
            />
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Button onClick={() => setIsNewTaskOpen(true)} variant="secondary" size="sm">
                Create Task
              </Button>
            </div>
          </div>
        )}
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
      <Modal isOpen={isNewTaskOpen} onClose={() => setIsNewTaskOpen(false)} title="Create New Task" size="md">
        <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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

          <Input
            label="Tags (comma separated)"
            value={newTagsInput}
            onChange={(e) => setNewTagsInput(e.target.value)}
            placeholder="e.g. frontend, bug, api"
          />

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
