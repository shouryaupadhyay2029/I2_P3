import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { User, Shield, Bell, Settings as SettingsIcon, Check, Palette } from 'lucide-react';

export default function Settings() {
  const { currentUser } = useWorkspace();
  const [activeSection, setActiveSection] = useState('profile');
  const [toastMessage, setToastMessage] = useState('');

  // Form State
  const [profileName, setProfileName] = useState(currentUser?.name || 'Administrator');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || 'admin@taskcollab.com');
  const [profileRole, setProfileRole] = useState(currentUser?.role || 'Lead Designer');

  const [workspaceName, setWorkspaceName] = useState('Personal Space');
  const [workspaceDesc, setWorkspaceDesc] = useState('Primary workspace for managing company projects, design sprints, and milestones.');
  const [defaultProject, setDefaultProject] = useState('Website Redesign');

  // Toggle rows
  const [assignmentsToggle, setAssignmentsToggle] = useState(true);
  const [commentsToggle, setCommentsToggle] = useState(true);
  const [updatesToggle, setUpdatesToggle] = useState(false);
  const [mentionsToggle, setMentionsToggle] = useState(true);
  const [deadlinesToggle, setDeadlinesToggle] = useState(true);

  // Appearance
  const [selectedTheme, setSelectedTheme] = useState('light');

  // Security Passwords
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (currentUser) {
      currentUser.name = profileName;
      currentUser.email = profileEmail;
      currentUser.role = profileRole;
    }
    triggerToast('Profile settings saved successfully.');
  };

  const handleWorkspaceSave = (e) => {
    e.preventDefault();
    triggerToast('Workspace settings saved successfully.');
  };

  const handleNotificationSave = (e) => {
    e.preventDefault();
    triggerToast('Notification preferences updated.');
  };

  const handleSecuritySave = (e) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      alert('New password and confirmation do not match.');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    triggerToast('Password updated successfully.');
  };

  const sidebarItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'workspace', label: 'Workspace', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const panelTransition = {
    initial: { opacity: 0, x: prefersReducedMotion ? 0 : 6 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: prefersReducedMotion ? 0 : -6 },
    transition: { duration: 0.2, ease: 'easeOut' }
  };

  return (
    <motion.div 
      className="settings-page"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <div className="settings-header">
        <h1 className="settings-header-title">Settings</h1>
        <p className="settings-header-desc">Manage your profile, workspace preferences, notifications, and security.</p>
      </div>

      {/* Main Grid */}
      <div className="settings-grid">
        
        {/* Left Sidebar Tab selectors */}
        <aside className="settings-sidebar">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`settings-sidebar-btn ${activeSection === item.id ? 'active' : ''}`}
            >
              <item.icon size={16} className="settings-sidebar-icon" />
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Right Active Settings Panel */}
        <div className="settings-content">
          
          {/* Toast Notification alert */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                className="active-filters-bar" 
                style={{ marginBottom: '24px', padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.12)', color: '#059669' }}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600 }}>
                  <Check size={14} />
                  <span>{toastMessage}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            
            {/* PROFILE PANEL */}
            {activeSection === 'profile' && (
              <motion.form key="profile" onSubmit={handleProfileSave} className="settings-panel-form" {...panelTransition}>
                <h3 className="settings-panel-title">Profile Settings</h3>
                <Input
                  label="Full Name"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                />
                <Input
                  type="email"
                  label="Email Address"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                />
                <Input
                  label="Job Title"
                  value={profileRole}
                  onChange={(e) => setProfileRole(e.target.value)}
                />
                <div style={{ paddingTop: '8px' }}>
                  <Button type="submit">Save Changes</Button>
                </div>
              </motion.form>
            )}

            {/* WORKSPACE PANEL */}
            {activeSection === 'workspace' && (
              <motion.form key="workspace" onSubmit={handleWorkspaceSave} className="settings-panel-form" {...panelTransition}>
                <h3 className="settings-panel-title">Workspace Configuration</h3>
                <Input
                  label="Workspace Name"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                />
                <div>
                  <label className="form-label">Workspace Description</label>
                  <textarea
                    value={workspaceDesc}
                    onChange={(e) => setWorkspaceDesc(e.target.value)}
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
                <div>
                  <label className="form-label">Default Project Behavior</label>
                  <select
                    value={defaultProject}
                    onChange={(e) => setDefaultProject(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid var(--color-border-strong)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '14px',
                      backgroundColor: 'var(--color-surface-primary)',
                      color: 'var(--color-text-primary)',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Website Redesign">Website Redesign</option>
                    <option value="Mobile Application">Mobile Application</option>
                    <option value="Unassigned">None</option>
                  </select>
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <Button type="submit">Save Settings</Button>
                </div>
              </motion.form>
            )}

            {/* NOTIFICATIONS PANEL */}
            {activeSection === 'notifications' && (
              <motion.form key="notifications" onSubmit={handleNotificationSave} className="settings-panel-form" {...panelTransition}>
                <h3 className="settings-panel-title">Notification Preferences</h3>
                <div className="settings-toggle-list">
                  
                  {/* Row 1 */}
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-details">
                      <span className="settings-toggle-title">Task assignments</span>
                      <span className="settings-toggle-desc">Notify when tasks are assigned to your member profile.</span>
                    </div>
                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={assignmentsToggle}
                        onChange={(e) => setAssignmentsToggle(e.target.checked)}
                      />
                      <span className="settings-slider" />
                    </label>
                  </div>

                  {/* Row 2 */}
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-details">
                      <span className="settings-toggle-title">Task comments</span>
                      <span className="settings-toggle-desc">Notify when a new comment is posted on tasks.</span>
                    </div>
                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={commentsToggle}
                        onChange={(e) => setCommentsToggle(e.target.checked)}
                      />
                      <span className="settings-slider" />
                    </label>
                  </div>

                  {/* Row 3 */}
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-details">
                      <span className="settings-toggle-title">Project updates</span>
                      <span className="settings-toggle-desc">Notify when projects status changes.</span>
                    </div>
                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={updatesToggle}
                        onChange={(e) => setUpdatesToggle(e.target.checked)}
                      />
                      <span className="settings-slider" />
                    </label>
                  </div>

                  {/* Row 4 */}
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-details">
                      <span className="settings-toggle-title">Mentions</span>
                      <span className="settings-toggle-desc">Notify when others mention your user tag.</span>
                    </div>
                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={mentionsToggle}
                        onChange={(e) => setMentionsToggle(e.target.checked)}
                      />
                      <span className="settings-slider" />
                    </label>
                  </div>

                  {/* Row 5 */}
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-details">
                      <span className="settings-toggle-title">Deadlines</span>
                      <span className="settings-toggle-desc">Notify 24 hours prior to task deadlines.</span>
                    </div>
                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={deadlinesToggle}
                        onChange={(e) => setDeadlinesToggle(e.target.checked)}
                      />
                      <span className="settings-slider" />
                    </label>
                  </div>

                </div>
                <div style={{ paddingTop: '16px', borderTop: '1px solid var(--color-border-subtle)' }}>
                  <Button type="submit">Save Preferences</Button>
                </div>
              </motion.form>
            )}

            {/* APPEARANCE PANEL */}
            {activeSection === 'appearance' && (
              <motion.div key="appearance" className="settings-panel-form" {...panelTransition}>
                <h3 className="settings-panel-title">Appearance Settings</h3>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Theme Selection</span>
                  <div className="settings-theme-options">
                    <div 
                      onClick={() => setSelectedTheme('light')} 
                      className={`settings-theme-option ${selectedTheme === 'light' ? 'active' : ''}`}
                    >
                      Light
                    </div>
                    <div 
                      onClick={() => setSelectedTheme('system')} 
                      className={`settings-theme-option ${selectedTheme === 'system' ? 'active' : ''}`}
                    >
                      System
                    </div>
                    <div 
                      onClick={() => setSelectedTheme('dark')} 
                      className={`settings-theme-option ${selectedTheme === 'dark' ? 'active' : ''}`}
                    >
                      Dark
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SECURITY PANEL */}
            {activeSection === 'security' && (
              <motion.form key="security" onSubmit={handleSecuritySave} className="settings-panel-form" {...panelTransition}>
                <h3 className="settings-panel-title">Change Password</h3>
                <Input
                  type="password"
                  label="Current Password"
                  required
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                />
                <Input
                  type="password"
                  label="New Password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
                <Input
                  type="password"
                  label="Confirm New Password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                />
                <div style={{ paddingTop: '8px' }}>
                  <Button type="submit">Update Password</Button>
                </div>
              </motion.form>
            )}

          </AnimatePresence>
        </div>

      </div>
    </motion.div>
  );
}
