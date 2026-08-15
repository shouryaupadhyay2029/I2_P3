import axios from 'axios';

// Resolve VITE_API_URL from Vite environment variables (or fall back to port 5000)
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  withCredentials: true, // Enables cookie transmissions across origins
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
