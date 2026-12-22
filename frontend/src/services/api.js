import axios from 'axios';

const rawBase = import.meta.env.VITE_API_BASE_URL || '/api';
const API_BASE_URL = rawBase.replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('studentpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const currentToken = localStorage.getItem('studentpulse_token');
    if (error.response && error.response.status === 401 && currentToken !== 'local_guest') {
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register') && window.location.pathname !== '/') {
        localStorage.removeItem('studentpulse_token');
        localStorage.removeItem('studentpulse_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
