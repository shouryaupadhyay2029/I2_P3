import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { Plus, Search, Mail, Briefcase, FileText, Activity } from 'lucide-react';

export default function Team() {
  const { users, projects, tasks, inviteMember, activities } = useWorkspace();

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Invitation Modal State
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('');

  const handleInvite = (e) => {
    e.preventDefault();
    if (inviteName.trim() === '' || inviteEmail.trim() === '') return;
    
    inviteMember({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole || 'Contributor'
    });

    setInviteName('');
    setInviteEmail('');
    setInviteRole('');
    setIsInviteOpen(false);
  };

  // Helper calculations
  const getUserStats = (userId) => {
    const userProjects = projects.filter((p) => p.members.includes(userId)).length;
    const userTasks = tasks.filter((t) => t.assigneeId === userId && t.status !== 'Completed').length;
    return { projectsCount: userProjects, tasksCount: userTasks };
  };

  const handleClearFilters = () => {
    setSearch('');
    setFilterRole('All');
    setFilterStatus('All');
  };

  const isFilterActive = search !== '' || filterRole !== 'All' || filterStatus !== 'All';

  // Filter Logic
  const filteredUsers = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                        u.role.toLowerCase().includes(search.toLowerCase()) || 
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'All' || u.role === filterRole;
    const matchStatus = filterStatus === 'All' || u.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  // Extract unique roles for filters
  const roles = ['All', ...new Set(users.map(u => u.role))];

  // Resolve team activities
  const teamActivities = activities.slice(0, 4);

  // Stagger parameters
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: prefersReducedMotion ? 0 : 0.05 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <motion.div 
      className="team-page"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <div className="team-header">
        <div className="team-header-details">
          <h1 className="team-header-title">Team</h1>
          <p className="team-header-desc">Everyone working across your workspace.</p>
        </div>
        <Button onClick={() => setIsInviteOpen(true)}>
          <Plus size={16} className="mr-1" /> Invite Member
        </Button>
      </div>

      {/* Toolbar */}
      <div className="team-toolbar">
        <div className="team-search-wrapper">
          <Search size={14} className="team-search-icon" />
          <input
            type="text"
            placeholder="Search team members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="team-search-input"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Role Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Role</span>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="tasks-filter-select"
            >
              {roles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Status</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="tasks-filter-select"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Away">Away</option>
            </select>
          </div>

          {isFilterActive && (
            <button onClick={handleClearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Directory Grid */}
      {filteredUsers.length > 0 ? (
        <motion.div 
          className="team-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredUsers.map((user) => {
            const stats = getUserStats(user.id);
            return (
              <motion.div 
                key={user.id} 
                variants={cardVariants}
                className="team-card"
                whileHover={prefersReducedMotion ? {} : { y: -2 }}
                transition={{ duration: 0.15 }}
              >
                <div>
                  {/* Avatar & status info */}
                  <div className="team-card-header">
                    <div className="team-card-info">
                      <Avatar name={user.name} size="lg" />
                      <div style={{ minWidth: 0, lineHeight: 1.2 }}>
                        <h3 className="team-card-name">{user.name}</h3>
                        <p className="team-card-role">{user.role}</p>
                      </div>
                    </div>
                    <span 
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        user.status === 'Active' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}
                    >
                      {user.status}
                    </span>
                  </div>

                  {/* Contact Info */}
                  <div className="team-card-email">
                    <Mail size={14} style={{ color: 'var(--color-text-muted)' }} />
                    <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{user.email}</span>
                  </div>
                </div>

                {/* Statistics Footer */}
                <div className="team-card-stats">
                  <div className="team-card-stat-box">
                    <span className="team-card-stat-label">
                      <Briefcase size={12} style={{ color: 'var(--color-text-muted)' }} /> Projects
                    </span>
                    <span className="team-card-stat-value">{stats.projectsCount}</span>
                  </div>

                  <div className="team-card-stat-box">
                    <span className="team-card-stat-label">
                      <FileText size={12} style={{ color: 'var(--color-text-muted)' }} /> Tasks
                    </span>
                    <span className="team-card-stat-value">{stats.tasksCount}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState 
          title="Your workspace is empty." 
          description="Invite teammates to start collaborating." 
          action={
            <Button onClick={() => setIsInviteOpen(true)} variant="secondary" size="sm">
              Invite Member
            </Button>
          }
        />
      )}

      {/* Recent Team Activity */}
      {teamActivities.length > 0 && (
        <div className="team-activity">
          <h3 className="team-activity-title flex items-center gap-2">
            <Activity size={16} /> Recent Team Activity
          </h3>
          <ul className="project-activity-timeline">
            {teamActivities.map((activity, idx) => (
              <li key={activity.id} className="project-activity-item">
                {idx !== teamActivities.length - 1 && (
                  <div className="project-activity-line" />
                )}
                <div className="project-activity-content">
                  <div className="project-activity-icon">
                    <Activity size={12} />
                  </div>
                  <div className="project-activity-text-group" style={{ paddingTop: '4px' }}>
                    <p className="project-activity-text">{activity.text}</p>
                    <span className="project-activity-time">{activity.time}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Invite Member Modal */}
      <Modal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} title="Invite Team Member" size="md">
        <form onSubmit={handleInvite} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Full Name"
            required
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder="e.g. John Doe"
          />

          <Input
            type="email"
            label="Email Address"
            required
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="e.g. john@example.com"
          />

          <Input
            label="Job Role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            placeholder="e.g. Frontend Engineer"
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid var(--color-border-subtle)' }}>
            <Button type="button" variant="secondary" onClick={() => setIsInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
