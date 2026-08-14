import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutGrid, CheckSquare, FolderKanban, Users, Calendar, 
  Settings, LogOut, Menu, X, Bell, Search, Briefcase, ChevronDown, HelpCircle
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';

export default function MainLayout() {
  const { currentUser, logoutUser } = useWorkspace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutGrid },
    { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Team', path: '/team', icon: Users },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
  ];

  // Resolve page title based on path
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 0) return ['Workspace', 'Home'];
    return ['Workspace', ...paths.map(p => p.charAt(0).toUpperCase() + p.slice(1))];
  };

  const breadcrumbs = getBreadcrumbs();

  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) {
    return null;
  }

  const sidebarContent = (
    <div className="sidebar-container">
      {/* Brand & Workspace Selector */}
      <div className="sidebar-brand-section">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            TC
          </div>
          <span className="sidebar-logo-text">TaskCollab</span>
        </div>
        
        <button className="workspace-selector">
          <div className="workspace-info">
            <Briefcase size={13} className="text-text-secondary" />
            <span className="workspace-name">Personal Space</span>
          </div>
          <ChevronDown size={13} className="text-text-muted" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-active-indicator"
                    className="sidebar-active-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon size={16} className={isActive ? 'text-text-primary' : 'text-text-muted'} />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Settings & User profile section */}
      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active-indicator"
                  className="sidebar-active-indicator"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <Settings size={16} className={isActive ? 'text-text-primary' : 'text-text-muted'} />
              <span>Settings</span>
            </>
          )}
        </NavLink>

        <div className="profile-card">
          <div className="profile-info">
            <Avatar name={currentUser.name} size="xs" className="shrink-0" />
            <div className="profile-details">
              <p className="profile-name">{currentUser.name}</p>
              <p className="profile-role">{currentUser.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="logout-button"
            title="Sign Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <aside className="sidebar-aside">
        <div className="sidebar-sticky-wrapper">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="mobile-drawer-overlay">
            {/* Backdrop */}
            <motion.div 
              className="mobile-drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Drawer Body */}
            <motion.div 
              className="mobile-drawer-sheet"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
            >
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="mobile-drawer-close"
              >
                <X size={16} />
              </button>
              <div className="h-full">
                {sidebarContent}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Primary viewport content */}
      <div className="viewport-wrapper">
        {/* Top Header */}
        <header className="app-header">
          <div className="header-left">
            {/* Mobile Hamburger menu */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="mobile-menu-trigger"
            >
              <Menu size={20} />
            </button>

            {/* Breadcrumbs */}
            <nav className="breadcrumbs-nav" aria-label="Breadcrumb">
              <ol className="breadcrumbs-list">
                {breadcrumbs.map((crumb, idx) => (
                  <li key={idx} className="breadcrumb-item">
                    {idx > 0 && <span className="breadcrumb-separator">/</span>}
                    <span className={idx === breadcrumbs.length - 1 ? 'breadcrumb-active' : ''}>
                      {crumb}
                    </span>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div className="header-right">
            {/* Global Search command hint */}
            <div className="search-widget">
              <Search size={14} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search tasks, projects..." 
                className="search-input"
                readOnly
              />
              <div className="search-shortcut-hint">
                <span>⌘</span>
                <span>K</span>
              </div>
            </div>

            {/* Help Button */}
            <button className="header-action-button" title="Help & Support">
              <HelpCircle size={18} />
            </button>

            {/* Bell Notifications */}
            <button className="header-action-button" title="Notifications">
              <Bell size={18} />
              <span className="notification-badge" />
            </button>

            {/* Profile Avatar */}
            <Avatar name={currentUser.name} size="sm" className="cursor-pointer" />
          </div>
        </header>

        {/* Content Body */}
        <main className="page-content-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
