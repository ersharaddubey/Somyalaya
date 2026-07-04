import axios from 'axios';

const BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/auth`;
const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const registerApi = (data) => api.post('/register', data);
export const loginApi = (data) => api.post('/login', data);
export const getMeApi = () => api.get('/me');
export const updateProfileApi = (data) => api.patch('/profile', data);
