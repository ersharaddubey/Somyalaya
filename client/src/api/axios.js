import axios from 'axios';

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api`,
});

// Automatically attach token + replay-protection nonce to every request
API.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const { token } = JSON.parse(user);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }

  // Replay attack protection — sirf state-changing requests pe
  if (config.method && config.method.toLowerCase() !== 'get') {
    config.headers['X-Request-Nonce'] =
      crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    config.headers['X-Request-Timestamp'] = Date.now().toString();
  }

  return config;
});

// ---- Auto refresh access token on 401 ----
let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token = null) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  refreshQueue = [];
};

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only retry on 401, and only once (avoid infinite loop)
    if (error.response?.status === 401 && !originalRequest._retry) {
      // If the refresh endpoint itself fails, log out directly
      if (originalRequest.url?.includes('/auth/refresh')) {
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Refresh already in progress, wait in the queue
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return API(originalRequest);
        }).catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const userStr = localStorage.getItem('user');
        const userData = userStr ? JSON.parse(userStr) : null;
        const refreshToken = userData?.refreshToken;

        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/auth/refresh`,
          { refreshToken }
        );

        const newAccessToken = data.token;

        // Save the new access token in localStorage, refreshToken stays the same
        userData.token = newAccessToken;
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', newAccessToken);

        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return API(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default API;