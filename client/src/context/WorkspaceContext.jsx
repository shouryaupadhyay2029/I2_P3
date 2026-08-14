import React, { createContext, useContext, useState } from 'react';
import { initialUsers } from '../data/users';
import { initialProjects } from '../data/projects';
import { initialTasks } from '../data/tasks';
import { initialActivities } from '../data/activity';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [users, setUsers] = useState(initialUsers);
  const [projects, setProjects] = useState(initialProjects);
  const [tasks, setTasks] = useState(initialTasks);
  const [activities, setActivities] = useState(initialActivities);
  const [currentUser, setCurrentUser] = useState(initialUsers[0]);

  // Utility to append activities logs
  const addActivity = (text) => {
    const newActivity = {
      id: `a_${Date.now()}`,
      text,
      time: 'Just now',
      userId: currentUser?.id || 'u1'
    };
    setActivities((prev) => [newActivity, ...prev]);
  };

  // Change task status (Todo, In Progress, Completed)
  const updateTaskStatus = (taskId, newStatus) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          const oldStatus = task.status;
          if (oldStatus !== newStatus) {
            addActivity(`${currentUser.name} moved "${task.title}" to ${newStatus}`);
          }
          return { ...task, status: newStatus };
        }
        return task;
      })
    );
  };

  // Change task priority (Low, Medium, High)
  const updateTaskPriority = (taskId, newPriority) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          addActivity(`${currentUser.name} changed priority of "${task.title}" to ${newPriority}`);
          return { ...task, priority: newPriority };
        }
        return task;
      })
    );
  };

  // Generic task field update (title, description, tags, etc.)
  const updateTaskDetails = (taskId, updatedFields) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          return { ...task, ...updatedFields };
        }
        return task;
      })
    );
  };

  // Insert a new task
  const addTask = (taskData) => {
    const newTask = {
      id: `t_${Date.now()}`,
      comments: [],
      subtasks: [],
      tags: [],
      status: 'Todo',
      ...taskData
    };
    setTasks((prev) => [...prev, newTask]);
    addActivity(`${currentUser.name} created task "${newTask.title}"`);
  };

  // Insert a new project
  const addProject = (projectData) => {
    const newProject = {
      id: `p_${Date.now()}`,
      members: ['u1'],
      status: 'Todo',
      ...projectData
    };
    setProjects((prev) => [...prev, newProject]);
    addActivity(`${currentUser.name} created project "${newProject.name}"`);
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
  const addCommentToTask = (taskId, commentText) => {
    const newComment = {
      id: `c_${Date.now()}`,
      userId: currentUser.id,
      text: commentText,
      timestamp: new Date().toISOString()
    };
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          return { ...task, comments: [...task.comments, newComment] };
        }
        return task;
      })
    );
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      addActivity(`${currentUser.name} commented on "${task.title}"`);
    }
  };

  // Toggle subtask checklist item
  const toggleSubtask = (taskId, subtaskId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          const updatedSubtasks = task.subtasks.map((sub) => {
            if (sub.id === subtaskId) {
              return { ...sub, completed: !sub.completed };
            }
            return sub;
          });
          return { ...task, subtasks: updatedSubtasks };
        }
        return task;
      })
    );
  };

  // Sign In Mock validation
  const loginUser = (email, password) => {
    const foundUser = users.find((u) => u.email === email) || users[0];
    setCurrentUser(foundUser);
    addActivity(`${foundUser.name} signed in`);
    return true;
  };

  // Sign Out Mock
  const logoutUser = () => {
    if (currentUser) {
      addActivity(`${currentUser.name} signed out`);
    }
    setCurrentUser(null);
  };

  return (
    <WorkspaceContext.Provider value={{
      users,
      projects,
      tasks,
      activities,
      currentUser,
      updateTaskStatus,
      updateTaskPriority,
      updateTaskDetails,
      addTask,
      addProject,
      inviteMember,
      addCommentToTask,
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
