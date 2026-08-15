import api from './api';

const authService = {
  /**
   * Register a new user account
   * @param {Object} userData - name, email, password, role, avatar
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Login user and establish session cookie
   * @param {Object} credentials - email, password
   */
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Logout current user and clear token cookie
   */
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  /**
   * Fetch currently logged-in user profile details
   */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

export default authService;
