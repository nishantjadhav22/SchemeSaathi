import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let sessionExpiredHandler = null;

export const setSessionExpiredHandler = (handler) => {
  sessionExpiredHandler = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const requestUrl = error.config?.url || '';

    const isAuthCheck = requestUrl.includes('/auth/me') || requestUrl.includes('/auth/login');

    if (
      status === 401 &&
      (code === 'SESSION_EXPIRED' || (!isAuthCheck && (code === 'NO_TOKEN' || code === 'INVALID_TOKEN')))
    ) {
      if (typeof sessionExpiredHandler === 'function') {
        sessionExpiredHandler(
          error.response?.data?.message || 'Your session has expired. Please log in again.'
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;
