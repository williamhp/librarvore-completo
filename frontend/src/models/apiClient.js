import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

function getStoredToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token');
}

function getRequestToken(config) {
  const headers = config?.headers;
  const authorization = typeof headers?.get === 'function'
    ? headers.get('Authorization')
    : headers?.Authorization || headers?.authorization;
  return typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestToken = getRequestToken(error.config);
    if (status === 401
      && !error.config?.url?.startsWith('/auth/')
      && requestToken
      && requestToken === getStoredToken()) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('usuario');
      window.dispatchEvent(new Event('librarvore:session-expired'));
    }
    return Promise.reject(error);
  },
);

export default api;
