import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import projectService from '../services/projectService';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import StatusBadge from '../components/ui/StatusBadge';
import PriorityBadge from '../components/ui/PriorityBadge';
import Tabs from '../components/ui/Tabs';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import { ArrowLeft, Calendar, CheckSquare, Clock } from 'lucide-react';

export default function ProjectDetail({ projectId, onBack }) {
  const { 
    tasks, 
    users, 
    activities, 
    updateTaskStatus 
  } = useWorkspace();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchProjectDetail = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await projectService.getProject(projectId);
        if (active && res.success && res.project) {
          setProject(res.project);
        }
      } catch (err) {
        if (active) {
          setError(true);
        }
        console.error('Failed to load project details:', err.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProjectDetail();
    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading project details...</span>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Failed to load project details.</span>
        <Button onClick={onBack} variant="secondary" size="sm">Go Back</Button>
      </div>
    );
  }

  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  const projectMembers = project.members || [];

  // Task statistics
  const totalTasks = projectTasks.length;
  const completedTasks = projectTasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = projectTasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = projectTasks.filter((t) => t.status === 'Todo').length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Resolve project specific activities
  const projectActivities = activities.filter((act) => 
    act.text.includes(project.name) || 
    projectTasks.some((t) => act.text.includes(t.title))
  );

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'tasks', label: 'Tasks', badge: projectTasks.length },
    { id: 'team', label: 'Team', badge: projectMembers.length },
    { id: 'activity', label: 'Activity' }
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <motion.div 
      className="project-detail"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Back navigation & Header */}
      <div className="project-detail-nav">
        <button 
          onClick={onBack} 
          className="project-detail-back-btn"
        >
          <ArrowLeft size={16} />
        </button>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
          Workspace / Projects / {project.name}
        </span>
      </div>

      <div className="project-detail-container">
        {/* Title metadata */}
        <div className="project-detail-header">
          <div>
            <div className="project-detail-title-group">
              <h1 className="project-detail-title">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="project-detail-desc">{project.description}</p>
          </div>

          <div className="project-detail-meta">
            <span className="project-detail-meta-item">
              <Calendar size={14} style={{ color: 'var(--color-text-muted)' }} />
              Due: {new Date(project.dueDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
            <span className="project-detail-meta-item">
              <CheckSquare size={14} style={{ color: 'var(--color-text-muted)' }} />
              {completedTasks}/{totalTasks} Tasks Completed
            </span>
          </div>
        </div>

        {/* Progress block */}
        <div className="project-progress">
          <div className="project-progress-header">
            <span>Project Completion Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div style={{
            height: '6px',
            backgroundColor: 'var(--color-surface-secondary)',
            borderRadius: '9999px',
            overflow: 'hidden',
            position: 'relative'
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={{
                height: '100%',
                backgroundColor: 'var(--landing-text)',
                borderRadius: '9999px'
              }}
            />
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="project-detail-tabs">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>
        
        {/* Tab content area */}
        <div style={{ marginTop: '8px' }}>
          {activeTab === 'overview' && (
            <div className="project-detail-overview">
              <div className="project-overview-main">
                <h3 className="project-overview-about-title">About Project</h3>
                <p className="project-overview-about-text">
                  This project aims to fulfill all guidelines specified in the planning documentation. Tasks are currently isolated on the frontend but support local updates. Team members can synchronize and comment on individual board items.
                </p>
                
                <div className="project-overview-stats">
                  <div className="project-overview-stat-box">
                    <span className="project-overview-stat-label">Todo</span>
                    <span className="project-overview-stat-value">{todoTasks}</span>
                  </div>
                  <div className="project-overview-stat-box">
                    <span className="project-overview-stat-label">Active</span>
                    <span className="project-overview-stat-value">{inProgressTasks}</span>
                  </div>
                  <div className="project-overview-stat-box">
                    <span className="project-overview-stat-label">Done</span>
                    <span className="project-overview-stat-value">{completedTasks}</span>
                  </div>
                </div>
              </div>

              <div className="project-overview-sidebar">
                <h3 className="project-overview-team-title">Team Allocations</h3>
                <div className="project-overview-team-grid">
                  {projectMembers.map((member) => (
                    <div key={member.id} className="project-overview-team-item">
                      <Avatar name={member.name} size="xs" />
                      <div style={{ minWidth: 0, lineHeight: 1.1 }}>
                        <p className="project-overview-member-name">{member.name}</p>
                        <p className="project-overview-member-role">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              {projectTasks.length > 0 ? (
                <div className="project-tasks-list">
                  {projectTasks.map((task) => {
                    const assignee = users.find((u) => u.id === task.assigneeId);
                    const isCompleted = task.status === 'Completed';
                    
                    return (
                      <div 
                        key={task.id} 
                        onClick={() => setSelectedTaskId(task.id)}
                        className={`project-task-row ${isCompleted ? 'completed' : ''}`}
                      >
                        <div className="project-task-left">
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={(e) => {
                              e.stopPropagation();
                              updateTaskStatus(task.id, e.target.checked ? 'Completed' : 'Todo');
                            }}
                            className="task-checkbox-input"
                          />
                          <span className="project-task-title">
                            {task.title}
                          </span>
                        </div>
                        <div className="project-task-right" onClick={(e) => e.stopPropagation()}>
                          {assignee && (
                            <div className="project-task-assignee">
                              <Avatar name={assignee.name} size="xs" />
                              <span style={{ fontSize: '11px' }}>{assignee.name.split(' ')[0]}</span>
                            </div>
                          )}
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', padding: '32px 0' }}>
                  No tasks defined for this project.
                </p>
              )}
            </div>
          )}

          {activeTab === 'team' && (
            <div className="project-team-grid">
              {projectMembers.map((member) => (
                <div key={member.id} className="project-team-card">
                  <div className="project-team-card-details">
                    <Avatar name={member.name} size="md" />
                    <div style={{ lineHeight: 1.2 }}>
                      <h4 className="project-team-card-name">{member.name}</h4>
                      <p className="project-team-card-role">{member.role}</p>
                      <p className="project-team-card-email">{member.email}</p>
                    </div>
                  </div>
                  <span className={`project-team-card-status ${(member.status || 'Active') === 'Active' ? 'active' : 'away'}`} />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'activity' && (
            <div style={{ padding: '8px 0' }}>
              {projectActivities.length > 0 ? (
                <ul className="project-activity-timeline">
                  {projectActivities.map((activity, idx) => (
                    <li key={activity.id} className="project-activity-item">
                      {idx !== projectActivities.length - 1 && (
                        <div className="project-activity-line" />
                      )}
                      <div className="project-activity-content">
                        <div className="project-activity-icon">
                          <Clock size={13} />
                        </div>
                        <div className="project-activity-text-group">
                          <p className="project-activity-text">{activity.text}</p>
                          <span className="project-activity-time">{activity.time}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontStyle: 'italic', fontSize: '13px', color: 'var(--color-text-muted)', textAlign: 'center', padding: '32px 0' }}>
                  No recent logs for this project.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          isOpen={!!selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </motion.div>
  );
}
