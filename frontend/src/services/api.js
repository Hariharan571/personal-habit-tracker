import axios from 'axios';

/**
 * Central Axios instance for communicating with the Express backend.
 * Reads VITE_API_URL from .env (defaults to '/api' for local Vite proxy).
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach the JWT token to every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('habit_tracker_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to get today's local date in YYYY-MM-DD format
export const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Authentication API calls
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Habit management & daily tracking API calls
export const habitAPI = {
  getAll: (date = getLocalDateString()) =>
    api.get('/habits', { params: { date } }),
  getToday: (date = getLocalDateString()) =>
    api.get('/habits/today', { params: { date } }),
  create: (data) =>
    api.post('/habits', { ...data, date: getLocalDateString() }),
  update: (id, data) =>
    api.put(`/habits/${id}`, { ...data, date: getLocalDateString() }),
  remove: (id) => api.delete(`/habits/${id}`),
  toggleCompletion: (id, date = getLocalDateString()) =>
    api.post(`/habits/${id}/toggle`, { date }),
};

// Progress statistics API calls
export const progressAPI = {
  getStats: (date = getLocalDateString()) =>
    api.get('/progress', { params: { date } }),
};

export default api;
