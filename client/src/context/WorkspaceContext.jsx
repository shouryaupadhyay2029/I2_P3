import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import projectService from '../services/projectService';
import taskService from '../services/taskService';
import api from '../services/api';
import { initialUsers } from '../data/users';
import { initialActivities } from '../data/activity';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  
  // Real database states
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [tasksError, setTasksError] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState(false);

  // Mock states (to be integrated in future phases)
  const [activities, setActivities] = useState(initialActivities);

  const currentUser = user || initialUsers[0];

  // Utility to append activities logs
  const addActivity = useCallback((text) => {
    const newActivity = {
      id: `a_${Date.now()}`,
      text,
      time: 'Just now',
      userId: currentUser?.id || 'u1'
    };
    setActivities((prev) => [newActivity, ...prev]);
  }, [currentUser]);

  // Fetch projects from database
  const refreshProjects = useCallback(async (params = {}) => {
    if (!isAuthenticated) return;
    setLoadingProjects(true);
    setProjectsError(false);
    try {
      const res = await projectService.getProjects(params);
      if (res.success) {
        setProjects(res.projects || []);
      }
    } catch (err) {
      setProjectsError(true);
      console.error('Failed to load projects from database:', err.message);
    } finally {
      setLoadingProjects(false);
    }
  }, [isAuthenticated]);

  // Fetch tasks from database
  const refreshTasks = useCallback(async (params = {}) => {
    if (!isAuthenticated) return;
    setLoadingTasks(true);
    setTasksError(false);
    try {
      const res = await taskService.getTasks(params);
      if (res.success) {
        setTasks(res.tasks || []);
      }
    } catch (err) {
      setTasksError(true);
      console.error('Failed to load tasks from database:', err.message);
    } finally {
      setLoadingTasks(false);
    }
  }, [isAuthenticated]);

  // Fetch users directory
  const refreshUsers = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingUsers(true);
    setUsersError(false);
    try {
      const res = await api.get('/users');
      if (res.data?.success) {
        setUsers(res.data.users || []);
      }
    } catch (err) {
      setUsersError(true);
      console.error('Failed to load users from database:', err.message);
    } finally {
      setLoadingUsers(false);
    }
  }, [isAuthenticated]);

  // Synchronize users, projects, and tasks on login/logout state change
  useEffect(() => {
    let active = true;
    const fetchWorkspaceData = async () => {
      if (isAuthenticated) {
        try {
          setLoadingProjects(true);
          setLoadingTasks(true);
          setLoadingUsers(true);
          const [projRes, userRes, taskRes] = await Promise.all([
            projectService.getProjects(),
            api.get('/users'),
            taskService.getTasks()
          ]);
          if (active) {
            setProjects(projRes.projects || []);
            setUsers(userRes.data?.users || []);
            setTasks(taskRes.tasks || []);
            setProjectsError(false);
            setTasksError(false);
            setUsersError(false);
          }
        } catch (err) {
          if (active) {
            setProjectsError(true);
            setTasksError(true);
            setUsersError(true);
          }
          console.error('Failed to initialize workspace data:', err.message);
        } finally {
          if (active) {
            setLoadingProjects(false);
            setLoadingTasks(false);
            setLoadingUsers(false);
          }
        }
      } else {
        // Clear workspace states on logout
        setProjects([]);
        setUsers(initialUsers);
        setTasks([]);
        setProjectsError(false);
        setTasksError(false);
        setUsersError(false);
        setLoadingProjects(false);
        setLoadingTasks(false);
        setLoadingUsers(false);
      }
    };

    fetchWorkspaceData();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // Change task status (Todo, In Progress, Completed)
  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const res = await taskService.updateTaskStatus(taskId, newStatus);
      if (res.success && res.task) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? res.task : t))
        );
        addActivity(`${currentUser.name} moved "${res.task.title}" to ${res.task.status}`);
      }
    } catch (err) {
      console.error('Failed to update task status:', err.message);
      throw err;
    }
  };

  // Change task priority (Low, Medium, High)
  const updateTaskPriority = async (taskId, newPriority) => {
    try {
      const res = await taskService.updateTaskPriority(taskId, newPriority);
      if (res.success && res.task) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? res.task : t))
        );
        addActivity(`${currentUser.name} changed priority of "${res.task.title}" to ${res.task.priority}`);
      }
    } catch (err) {
      console.error('Failed to update task priority:', err.message);
      throw err;
    }
  };

  // Generic task field update (title, description, tags, etc.)
  const updateTaskDetails = async (taskId, updatedFields) => {
    try {
      const res = await taskService.updateTask(taskId, updatedFields);
      if (res.success && res.task) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? res.task : t))
        );
        return res.task;
      }
    } catch (err) {
      console.error('Failed to update task details:', err.message);
      throw err;
    }
  };

  // Insert a new task
  const addTask = async (taskData) => {
    try {
      const res = await taskService.createTask(taskData);
      if (res.success && res.task) {
        setTasks((prev) => [res.task, ...prev]);
        addActivity(`${currentUser.name} created task "${res.task.title}"`);
        return res.task;
      }
    } catch (err) {
      console.error('Failed to create task on database:', err.message);
      throw err;
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      const res = await taskService.deleteTask(taskId);
      if (res.success) {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        addActivity(`${currentUser.name} deleted task`);
        return true;
      }
    } catch (err) {
      console.error('Failed to delete task from database:', err.message);
      throw err;
    }
  };

  // Insert a new project
  const addProject = async (projectData) => {
    try {
      const res = await projectService.createProject(projectData);
      if (res.success && res.project) {
        setProjects((prev) => [res.project, ...prev]);
        addActivity(`${currentUser.name} created project "${res.project.name}"`);
        return res.project;
      }
    } catch (err) {
      console.error('Failed to create project on database:', err.message);
      throw err;
    }
  };

  // Update project details
  const updateProject = async (projectId, updatedFields) => {
    try {
      const res = await projectService.updateProject(projectId, updatedFields);
      if (res.success && res.project) {
        setProjects((prev) =>
          prev.map((p) => (p.id === projectId ? res.project : p))
        );
        addActivity(`${currentUser.name} updated project "${res.project.name}"`);
        return res.project;
      }
    } catch (err) {
      console.error('Failed to update project on database:', err.message);
      throw err;
    }
  };

  // Delete project
  const deleteProject = async (projectId) => {
    try {
      const res = await projectService.deleteProject(projectId);
      if (res.success) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
        addActivity(`${currentUser.name} deleted project`);
        return true;
      }
    } catch (err) {
      console.error('Failed to delete project from database:', err.message);
      throw err;
    }
  };

  // Invite team member
  const inviteMember = (memberData) => {
    const newMember = {
      id: `u_${Date.now()}`,
      status: 'Active',
      ...memberData
    };
    setUsers((prev) => [...prev, newMember]);
    addActivity(`${currentUser.name} invited ${newMember.name} to the workspace`);
  };

  // Add comment to task
  const addCommentToTask = async (taskId, commentText) => {
    try {
      const res = await taskService.addTaskComment(taskId, commentText);
      if (res.success && res.comment) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t.id === taskId) {
              return {
                ...t,
                comments: [...(t.comments || []), res.comment]
              };
            }
            return t;
          })
        );
        addActivity(`${currentUser.name} commented on task`);
        return res.comment;
      }
    } catch (err) {
      console.error('Failed to add comment to task:', err.message);
      throw err;
    }
  };

  // Delete comment from task
  const deleteCommentFromTask = async (taskId, commentId) => {
    try {
      const res = await taskService.deleteTaskComment(taskId, commentId);
      if (res.success) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t.id === taskId) {
              return {
                ...t,
                comments: (t.comments || []).filter((c) => c.id !== commentId)
              };
            }
            return t;
          })
        );
        addActivity(`${currentUser.name} deleted comment`);
        return true;
      }
    } catch (err) {
      console.error('Failed to delete comment from task:', err.message);
      throw err;
    }
  };

  // Toggle subtask checklist item
  const toggleSubtask = async (taskId, subtaskId) => {
    try {
      const task = tasks.find((t) => t.id === taskId);
      const subtask = task?.subtasks?.find((sub) => sub.id === subtaskId);
      if (!subtask) return;

      const res = await taskService.updateSubtask(taskId, subtaskId, !subtask.completed);
      if (res.success && res.task) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? res.task : t))
        );
      }
    } catch (err) {
      console.error('Failed to toggle subtask:', err.message);
      throw err;
    }
  };

  // Sign In Mock validation (retained for backward compatibility if called)
  const loginUser = (email, password) => {
    const foundUser = users.find((u) => u.email === email) || users[0];
    addActivity(`${foundUser.name} signed in`);
    return true;
  };

  // Sign Out Mock (retained for backward compatibility if called)
  const logoutUser = () => {
    if (currentUser) {
      addActivity(`${currentUser.name} signed out`);
    }
  };

  return (
    <WorkspaceContext.Provider value={{
      users,
      projects,
      tasks,
      activities,
      currentUser,
      loadingProjects,
      projectsError,
      refreshProjects,
      loadingTasks,
      tasksError,
      refreshTasks,
      loadingUsers,
      usersError,
      refreshUsers,
      updateTaskStatus,
      updateTaskPriority,
      updateTaskDetails,
      addTask,
      deleteTask,
      updateProject,
      deleteProject,
      addProject,
      inviteMember,
      addCommentToTask,
      deleteCommentFromTask,
      toggleSubtask,
      loginUser,
      logoutUser
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
