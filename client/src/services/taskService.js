import api from './api';

const taskService = {
  /**
   * Fetch tasks for the current user matching filters
   * @param {Object} params - project, assignee, status, priority, search, sort
   */
  getTasks: async (params = {}) => {
    const response = await api.get('/tasks', { params });
    return response.data;
  },

  /**
   * Fetch a single task by ID
   * @param {string} id - task ID
   */
  getTask: async (id) => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Create a new task
   * @param {Object} taskData - title, description, projectId, assigneeId, priority, status, dueDate, tags, subtasks
   */
  createTask: async (taskData) => {
    const response = await api.post('/tasks', taskData);
    return response.data;
  },

  /**
   * Update task details
   * @param {string} id - task ID
   * @param {Object} updatedFields - task details to update
   */
  updateTask: async (id, updatedFields) => {
    const response = await api.put(`/tasks/${id}`, updatedFields);
    return response.data;
  },

  /**
   * Delete a task
   * @param {string} id - task ID
   */
  deleteTask: async (id) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Update task status (completed, in-progress, todo)
   * @param {string} id - task ID
   * @param {string} status - new status value
   */
  updateTaskStatus: async (id, status) => {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data;
  },

  /**
   * Update task priority (low, medium, high)
   * @param {string} id - task ID
   * @param {string} priority - new priority value
   */
  updateTaskPriority: async (id, priority) => {
    const response = await api.patch(`/tasks/${id}/priority`, { priority });
    return response.data;
  },

  /**
   * Toggle a subtask's completion status
   * @param {string} taskId - task ID
   * @param {string} subtaskId - subtask sub-ID
   * @param {boolean} completed - is subtask finished
   */
  updateSubtask: async (taskId, subtaskId, completed) => {
    const response = await api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, { completed });
    return response.data;
  },

  /**
   * Fetch comments for a task
   * @param {string} taskId - task ID
   */
  getTaskComments: async (taskId) => {
    const response = await api.get(`/tasks/${taskId}/comments`);
    return response.data;
  },

  /**
   * Add a comment to a task
   * @param {string} taskId - task ID
   * @param {string} content - comment text content
   */
  addTaskComment: async (taskId, content) => {
    const response = await api.post(`/tasks/${taskId}/comments`, { content });
    return response.data;
  },

  /**
   * Delete a comment from a task
   * @param {string} taskId - task ID
   * @param {string} commentId - comment ID to delete
   */
  deleteTaskComment: async (taskId, commentId) => {
    const response = await api.delete(`/tasks/${taskId}/comments/${commentId}`);
    return response.data;
  }
};

export default taskService;
