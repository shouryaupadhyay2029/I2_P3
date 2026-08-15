import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { Plus, Search, Mail, Briefcase, FileText, Activity, ArrowUpRight } from 'lucide-react';

export default function Team() {
  const { 
    users, 
    projects, 
    tasks, 
    inviteMember, 
    activities,
    loadingUsers,
    usersError,
    refreshUsers
  } = useWorkspace();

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
    const userInProgress = tasks.filter((t) => t.assigneeId === userId && t.status === 'In Progress').length;
    const userDueTasks = tasks.filter((t) => t.assigneeId === userId && t.status !== 'Completed' && t.dueDate).length;
    return { 
      projectsCount: userProjects, 
      tasksCount: userTasks,
      inProgressCount: userInProgress,
      dueTasksCount: userDueTasks
    };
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

  // Loading / Error states
  if (loadingUsers) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading team members...</span>
      </div>
    );
  }

  if (usersError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load team members.</span>
        <Button onClick={refreshUsers} variant="secondary" size="sm">Retry</Button>
      </div>
    );
  }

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
                className="team-member-card"
                whileHover={prefersReducedMotion ? {} : { y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <div>
                  {/* Identity Header */}
                  <div className="team-member-header">
                    <div style={{ display: 'flex', gap: '16px', minWidth: 0 }}>
                      <div className="team-member-avatar-wrapper">
                        <div className="team-member-avatar-ring">
                          <Avatar name={user.name} size="lg" />
                        </div>
                        <span className={`team-member-presence-dot ${user.status === 'Active' ? 'active' : 'away'}`} />
                      </div>

                      <div className="team-member-identity">
                        <h3 className="team-member-name">{user.name}</h3>
                        <span className="team-member-role">{user.role}</span>
                        <span className="team-member-email">{user.email}</span>
                      </div>
                    </div>

                    <span className={`team-member-status ${user.status === 'Active' ? 'active' : 'away'}`}>
                      ● {user.status}
                    </span>
                  </div>

                  {/* Understated metric strip */}
                  <div className="team-member-metrics">
                    <div className="team-member-metric">
                      <span className="team-member-metric-label">Projects</span>
                      <span className="team-member-metric-value">{stats.projectsCount}</span>
                    </div>
                    <div className="team-member-metric">
                      <span className="team-member-metric-label">Tasks</span>
                      <span className="team-member-metric-value">{stats.tasksCount}</span>
                    </div>
                    <div className="team-member-metric">
                      <span className="team-member-metric-label">Active</span>
                      <span className="team-member-metric-value">{stats.inProgressCount}</span>
                    </div>
                  </div>
                </div>

                {/* Footer status line & actionCircular button */}
                <div className="team-member-footer">
                  <span className="team-member-activity-signal">
                    {stats.dueTasksCount > 0 
                      ? `${stats.dueTasksCount} task${stats.dueTasksCount !== 1 ? 's' : ''} due soon`
                      : 'No urgent deadlines'
                    }
                  </span>
                  
                  <button className="team-member-action" type="button" aria-label="View Profile details">
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <EmptyState 
          title="No team members found." 
          description="Try changing your search terms or invite teammates to start collaborating." 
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
