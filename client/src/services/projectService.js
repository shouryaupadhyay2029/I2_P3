import api from './api';

const projectService = {
  /**
   * Fetch projects for the logged-in user
   * @param {Object} params - search, status, sort query parameters
   */
  getProjects: async (params = {}) => {
    const response = await api.get('/projects', { params });
    return response.data;
  },

  /**
   * Fetch a single project detail by ID
   * @param {string} id - project Mongoose ObjectId
   */
  getProject: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  /**
   * Create a new project
   * @param {Object} projectData - name, description, status, dueDate, members
   */
  createProject: async (projectData) => {
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  /**
   * Update project details
   * @param {string} id - project ID
   * @param {Object} updatedFields - fields to update
   */
  updateProject: async (id, updatedFields) => {
    const response = await api.put(`/projects/${id}`, updatedFields);
    return response.data;
  },

  /**
   * Delete a project
   * @param {string} id - project ID
   */
  deleteProject: async (id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  }
};

export default projectService;
