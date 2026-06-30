import axios from 'axios';

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api`,
});

// Har request mein token + replay-protection nonce automatically lagao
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

    // Sirf 401 pe retry karo, aur sirf ek baar (infinite loop avoid)
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Agar refresh endpoint khud fail ho gaya, to seedha logout
      if (originalRequest.url?.includes('/auth/refresh')) {
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Refresh already chal raha hai, queue mein wait karo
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

        // localStorage mein naya access token save karo, refreshToken same rahega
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