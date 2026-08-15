import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Calendar, Folder, CheckSquare, X, ChevronDown, Check } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import StatusBadge from '../components/ui/StatusBadge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ProjectDetail from './ProjectDetail';

export default function Projects() {
  const { 
    projects, 
    tasks, 
    users, 
    addProject, 
    loadingProjects, 
    projectsError, 
    refreshProjects 
  } = useWorkspace();

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);
  
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('name'); // name, progress, dueDate
  
  // Modal State
  const [isNewProjOpen, setIsNewProjOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjDueDate, setNewProjDueDate] = useState('');
  const [newProjStatus, setNewProjStatus] = useState('Planning');
  const [selectedMembers, setSelectedMembers] = useState([]);
  
  const [nameError, setNameError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isNewProjOpen) {
        setIsNewProjOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNewProjOpen]);

  // Stats calculation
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

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setNameError('');
    if (newProjName.trim() === '') {
      setNameError('Project name is required.');
      return;
    }
    
    setIsCreating(true);
    try {
      await addProject({
        name: newProjName,
        description: newProjDesc,
        status: newProjStatus,
        dueDate: newProjDueDate || new Date().toISOString().split('T')[0],
        members: selectedMembers
      });

      setNewProjName('');
      setNewProjDesc('');
      setNewProjDueDate('');
      setNewProjStatus('Planning');
      setSelectedMembers([]);
      setIsNewProjOpen(false);
    } catch (err) {
      setNameError(err.response?.data?.message || 'Failed to create project.');
    } finally {
      setIsCreating(false);
    }
  };

  const toggleMemberSelection = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setFilterStatus('All');
  };

  const isFilterActive = search !== '' || filterStatus !== 'All';

  // Stagger Animations
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: prefersReducedMotion ? 0 : 0.05 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
    }
  };

  // Filter & Sort list
  const filteredProjects = projects
    .filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'All' || p.status === filterStatus;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress') {
        return getProjectStats(b.id).progress - getProjectStats(a.id).progress;
      }
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return 0;
    });

  if (selectedProjectId) {
    return (
      <ProjectDetail
        projectId={selectedProjectId}
        onBack={() => setSelectedProjectId(null)}
      />
    );
  }

  // Loading / Error states
  if (loadingProjects) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading projects...</span>
      </div>
    );
  }

  if (projectsError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load projects.</span>
        <Button onClick={refreshProjects} variant="secondary" size="sm">Retry</Button>
      </div>
    );
  }

  return (
    <motion.div 
      className="projects-page"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <div className="projects-header">
        <div className="projects-header-details">
          <h1 className="projects-header-title">Projects</h1>
          <p className="projects-header-desc">Organize work, track progress, and keep your team aligned.</p>
        </div>
        <Button onClick={() => setIsNewProjOpen(true)}>
          <Plus size={16} className="mr-1" /> New Project
        </Button>
      </div>

      {/* Toolbar */}
      <div className="projects-toolbar">
        <div className="projects-search-wrapper">
          <Search size={14} className="projects-search-icon" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="projects-search-input"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Status</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="tasks-filter-select"
            >
              <option value="All">All</option>
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          {/* Sorting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="tasks-filter-select"
            >
              <option value="name">Name</option>
              <option value="progress">Progress</option>
              <option value="dueDate">Due Date</option>
            </select>
          </div>

          {isFilterActive && (
            <button onClick={handleClearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Projects Grid / Loading / Error */}
      {loadingProjects ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '12px' }}>
          <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading projects...</span>
        </div>
      ) : projectsError ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load projects.</span>
          <Button onClick={() => refreshProjects()} variant="secondary" size="sm">Retry</Button>
        </div>
      ) : filteredProjects.length > 0 ? (
        <motion.div 
          className="projects-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredProjects.map((project) => {
            const stats = getProjectStats(project.id);
            const projectMembers = users.filter((u) => project.members.includes(u.id));

            return (
              <motion.div
                key={project.id}
                variants={cardVariants}
                onClick={() => setSelectedProjectId(project.id)}
                className="project-card"
                whileHover={prefersReducedMotion ? {} : { scale: 1.005, y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="project-card-header">
                    <div className="project-card-title-group">
                      <Folder size={18} className="project-card-icon" />
                      <h3 className="project-card-title">{project.name}</h3>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                  
                  <p className="project-card-desc">
                    {project.description}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Progress block */}
                  <div className="project-progress">
                    <div className="project-progress-header">
                      <span>Progress</span>
                      <span>{stats.progress}%</span>
                    </div>
                    <div style={{
                      height: '4px',
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderRadius: '9999px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.progress}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        style={{
                          height: '100%',
                          backgroundColor: 'var(--landing-text)',
                          borderRadius: '9999px'
                        }}
                      />
                    </div>
                  </div>

                  {/* Card meta footer */}
                  <div className="project-meta">
                    <div className="project-meta-item">
                      <Calendar size={14} style={{ color: 'var(--color-text-muted)' }} />
                      <span>Due {new Date(project.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    </div>

                    <div className="project-meta-item">
                      <CheckSquare size={14} style={{ color: 'var(--color-text-muted)', marginRight: '4px' }} />
                      <span>{stats.count} Tasks</span>
                      
                      <div className="project-team" style={{ marginLeft: '12px' }}>
                        {projectMembers.slice(0, 3).map((m) => (
                          <Avatar key={m.id} name={m.name} size="xs" className="project-team-avatar" />
                        ))}
                        {projectMembers.length > 3 && (
                          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 700, marginLeft: '4px' }}>
                            +{projectMembers.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState 
          title="No projects yet." 
          description="Create your first project to start organizing your work." 
          action={
            <Button onClick={() => setIsNewProjOpen(true)} variant="secondary" size="sm">
              Create Project
            </Button>
          }
        />
      )}

      {/* New Project Creator Modal */}
      <AnimatePresence>
        {isNewProjOpen && (
          <div className="project-modal-overlay">
            {/* Backdrop */}
            <motion.div
              className="project-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewProjOpen(false)}
            />

            {/* Modal Box */}
            <motion.div
              className="project-create-modal"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Header */}
              <div className="project-modal-header">
                <span className="project-modal-eyebrow">New Project</span>
                <h3 className="project-modal-title">Create a project</h3>
                <p className="project-modal-description">
                  Set up the workspace, define the deadline, and bring your team together.
                </p>
                <button
                  type="button"
                  className="project-modal-close-btn"
                  onClick={() => setIsNewProjOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleCreateProject} className="project-form">
                
                {/* Project Name */}
                <div className="project-field">
                  <label className="project-field-label">
                    Project name
                    <input
                      type="text"
                      className={`project-name-input ${nameError ? 'error' : ''}`}
                      placeholder="e.g. Website Redesign"
                      value={newProjName}
                      onChange={(e) => {
                        setNewProjName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                    />
                  </label>
                  {nameError && (
                    <span style={{ fontSize: '11px', color: '#EF4444', fontWeight: 600 }}>{nameError}</span>
                  )}
                </div>

                {/* Description */}
                <div className="project-field">
                  <label className="project-field-label">
                    Description
                    <span className="project-field-helper">What are you building and why?</span>
                    <textarea
                      className="project-description-textarea"
                      placeholder="Provide a detailed description of the project objective..."
                      value={newProjDesc}
                      onChange={(e) => setNewProjDesc(e.target.value)}
                    />
                  </label>
                </div>

                {/* Setup Row */}
                <div className="project-setup-row">
                  {/* Status selection */}
                  <div className="project-field">
                    <label className="project-field-label">
                      Status
                      <div className="project-select-wrapper">
                        <select
                          className="project-select"
                          value={newProjStatus}
                          onChange={(e) => setNewProjStatus(e.target.value)}
                        >
                          <option value="Planning">Planning</option>
                          <option value="Active">Active</option>
                          <option value="Completed">Completed</option>
                          <option value="On Hold">On Hold</option>
                        </select>
                        <ChevronDown size={14} className="project-select-chevron" />
                      </div>
                    </label>
                  </div>

                  {/* Due Date */}
                  <div className="project-field">
                    <label className="project-field-label">
                      Due date
                      <div className="project-date-input-wrapper">
                        <input
                          type="date"
                          className="project-date-input"
                          value={newProjDueDate}
                          onChange={(e) => setNewProjDueDate(e.target.value)}
                        />
                        <Calendar size={14} className="project-date-icon" />
                      </div>
                    </label>
                  </div>
                </div>

                {/* Team Members */}
                <div className="project-field">
                  <label className="project-field-label">
                    Team members
                    <span className="project-field-helper">Who should have access to this project?</span>
                  </label>

                  <div className="project-team-selector">
                    {users.map((member) => {
                      const isSelected = selectedMembers.includes(member.id);
                      return (
                        <div
                          key={member.id}
                          className={`project-member-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleMemberSelection(member.id)}
                        >
                          <div className="project-member-profile">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}} // toggled by outer click
                              className="task-checkbox-input"
                            />
                            <Avatar name={member.name} size="xs" />
                            <div className="project-member-name-role">
                              <span className="project-member-name">{member.name}</span>
                              <span className="project-member-role">{member.role}</span>
                            </div>
                          </div>
                          {isSelected && <Check size={14} style={{ color: 'var(--color-text-primary)' }} />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected members avatar summary */}
                  {selectedMembers.length > 0 && (
                    <div className="project-selected-summary">
                      <div className="project-selected-avatars">
                        {users
                          .filter((u) => selectedMembers.includes(u.id))
                          .slice(0, 3)
                          .map((u) => (
                            <Avatar
                              key={u.id}
                              name={u.name}
                              size="xs"
                              className="project-selected-avatar"
                            />
                          ))}
                      </div>
                      {selectedMembers.length > 3 && (
                        <span className="project-selected-badge">
                          +{selectedMembers.length - 3} selected
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="project-modal-footer">
                  <span className="project-modal-footer-left">Esc to cancel</span>
                  <div className="project-modal-footer-right">
                    <button
                      type="button"
                      className="project-modal-btn-cancel"
                      onClick={() => setIsNewProjOpen(false)}
                      disabled={isCreating}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="project-modal-btn-submit"
                      disabled={isCreating}
                    >
                      {isCreating ? (
                        <>
                          <div className="project-spinner" />
                          <span>Creating…</span>
                        </>
                      ) : (
                        <span>Create Project</span>
                      )}
                    </button>
                  </div>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
