import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { motion, AnimatePresence } from 'framer-motion';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import Button from '../components/ui/Button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';

export default function Calendar() {
  const { tasks, loadingTasks, tasksError, refreshTasks } = useWorkspace();
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  // Current calendar date pointer (Default to current real today's date)
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper date calculators
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => {
    // Return index starting from Monday (0: Mon, ..., 6: Sun)
    const day = new Date(y, m, 1).getDay();
    return day === 0 ? 6 : day - 1; 
  };

  const totalDays = getDaysInMonth(year, month);
  const startDayOfWeek = getFirstDayOfMonth(year, month);

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const resetToToday = () => {
    setCurrentDate(new Date());
  };

  const getTasksForDate = (dateNum) => {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDate = String(dateNum).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDate}`;
    return tasks.filter((t) => t.dueDate && t.dueDate.split('T')[0] === dateStr);
  };

  // Generate grid cells
  const gridCells = [];
  // Prefix empty cells
  for (let i = 0; i < startDayOfWeek; i++) {
    gridCells.push({ dayNum: '', type: 'empty' });
  }
  // Month days
  for (let d = 1; d <= totalDays; d++) {
    gridCells.push({ dayNum: d, type: 'day' });
  }

  // Resolve upcoming deadlines list
  const upcomingTasks = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const isToday = (dayNum) => {
    const now = new Date();
    return year === now.getFullYear() && month === now.getMonth() && dayNum === now.getDate();
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Loading / Error states
  if (loadingTasks) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '12px' }}>
        <div className="project-spinner" style={{ width: '28px', height: '28px', borderTopColor: 'var(--landing-text)', borderRightColor: 'rgba(0,0,0,0.05)', borderBottomColor: 'rgba(0,0,0,0.05)', borderLeftColor: 'rgba(0,0,0,0.05)' }} />
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Loading calendar data...</span>
      </div>
    );
  }

  if (tasksError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px', gap: '16px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>Unable to load calendar data.</span>
        <Button onClick={refreshTasks} variant="secondary" size="sm">Retry</Button>
      </div>
    );
  }

  return (
    <motion.div 
      className="calendar-page"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Page Header */}
      <div className="calendar-header">
        <div className="calendar-header-details">
          <h1 className="calendar-header-title">Calendar</h1>
          <p className="calendar-header-desc">Keep deadlines and upcoming work in view.</p>
        </div>
      </div>

      {/* Calendar Columns Layout */}
      <div className="calendar-layout">
        
        {/* Monthly view */}
        <div className="calendar-container">
          
          {/* Header Toolbar */}
          <div className="calendar-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CalendarIcon size={16} style={{ color: 'var(--color-text-muted)' }} />
              <span className="calendar-current-label">{monthNames[month]} {year}</span>
            </div>
            
            <div className="calendar-nav-buttons">
              <button onClick={prevMonth} className="calendar-nav-btn" aria-label="Previous Month">
                <ChevronLeft size={16} />
              </button>
              <button onClick={resetToToday} className="calendar-nav-btn" style={{ fontSize: '11px', fontWeight: 600, padding: '6px 12px' }} aria-label="Reset to Today">
                Today
              </button>
              <button onClick={nextMonth} className="calendar-nav-btn" aria-label="Next Month">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Weekday columns */}
          <div className="calendar-weekdays">
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
            <div>Sun</div>
          </div>

          {/* Grid Cells */}
          <div className="calendar-grid">
            {gridCells.map((cell, index) => {
              const dayTasks = cell.type === 'day' ? getTasksForDate(cell.dayNum) : [];
              const cellIsToday = cell.type === 'day' && isToday(cell.dayNum);
              
              return (
                <div 
                  key={index} 
                  className={`calendar-cell ${cell.type === 'empty' ? 'empty' : ''} ${cellIsToday ? 'today' : ''}`}
                >
                  <span className="calendar-date-number">{cell.dayNum}</span>
                  
                  <div className="calendar-cell-tasks">
                    {dayTasks.map((t) => {
                      const isCompleted = t.status === 'Completed';
                      const pClass = isCompleted 
                        ? 'completed' 
                        : t.priority === 'High' 
                          ? 'priority-high' 
                          : t.priority === 'Medium' 
                            ? 'priority-medium' 
                            : 'priority-low';
                            
                      return (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTaskId(t.id)}
                          className={`calendar-event-chip ${pClass}`}
                          title={`${t.title} - ${t.priority} Priority`}
                        >
                          {t.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar - Upcoming Deadlines */}
        <div className="calendar-sidebar">
          <h3 className="calendar-sidebar-title">
            <Clock size={16} style={{ color: 'var(--color-text-muted)' }} /> Upcoming Deadlines
          </h3>
          <div className="calendar-upcoming-list">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => (
                <div 
                  key={task.id} 
                  onClick={() => setSelectedTaskId(task.id)}
                  className="calendar-upcoming-item"
                >
                  <h4 className="calendar-upcoming-task-title">{task.title}</h4>
                  <span className="calendar-upcoming-task-meta">
                    Due {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            ) : (
              <p style={{ fontStyle: 'italic', fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
                No deadlines for this month.
              </p>
            )}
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
    </motion.div>
  );
}
