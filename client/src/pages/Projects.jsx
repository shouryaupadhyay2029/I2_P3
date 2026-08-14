import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Calendar, Folder, CheckSquare } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import StatusBadge from '../components/ui/StatusBadge';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ProjectDetail from './ProjectDetail';

export default function Projects() {
  const { projects, tasks, users, addProject } = useWorkspace();
  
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

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (newProjName.trim() === '') return;
    
    addProject({
      name: newProjName,
      description: newProjDesc,
      status: newProjStatus,
      dueDate: newProjDueDate || new Date().toISOString().split('T')[0],
      members: selectedMembers.length > 0 ? selectedMembers : [users[0]?.id]
    });

    setNewProjName('');
    setNewProjDesc('');
    setNewProjDueDate('');
    setNewProjStatus('Planning');
    setSelectedMembers([]);
    setIsNewProjOpen(false);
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

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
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
          description="Create a project to organize your team's work." 
          action={
            <Button onClick={() => setIsNewProjOpen(true)} variant="secondary" size="sm">
              Create Project
            </Button>
          }
        />
      )}

      {/* New Project Creator Modal */}
      <Modal isOpen={isNewProjOpen} onClose={() => setIsNewProjOpen(false)} title="Create New Project" size="md">
        <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Project Name"
            required
            value={newProjName}
            onChange={(e) => setNewProjName(e.target.value)}
            placeholder="e.g. Mobile Application V2"
          />

          <div>
            <label className="form-label">Description</label>
            <textarea
              value={newProjDesc}
              onChange={(e) => setNewProjDesc(e.target.value)}
              placeholder="Provide a detailed description of the project objective..."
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
              <label className="form-label">Status</label>
              <select
                value={newProjStatus}
                onChange={(e) => setNewProjStatus(e.target.value)}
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
                <option value="Planning">Planning</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <Input
              type="date"
              label="Due Date"
              value={newProjDueDate}
              onChange={(e) => setNewProjDueDate(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Team Members</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
              maxHeight: '120px',
              overflowY: 'auto',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              backgroundColor: 'var(--color-surface-primary)'
            }}>
              {users.map((u) => (
                <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-primary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(u.id)}
                    onChange={() => toggleMemberSelection(u.id)}
                    className="task-checkbox-input"
                  />
                  <span>{u.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-border-subtle)' }}>
            <Button type="button" variant="secondary" onClick={() => setIsNewProjOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
