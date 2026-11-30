import axios from 'axios';
import { AUTH_EVENTS } from '../utils/constants';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/auth';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

const AUTH_PUBLIC_PATHS = ['/login', '/faculty-login'];

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.message;
    const requestUrl = error?.config?.url || '';

    let friendlyMessage = serverMessage || 'An unexpected error occurred.';

    if (!error.response) {
      friendlyMessage =
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Please check your connection and try again.'
          : 'Network error. Unable to reach the LMS server.';
    } else {
      switch (status) {
        case 400:
          friendlyMessage = serverMessage || 'Invalid request data. Please check your inputs.';
          break;
        case 401: {
          friendlyMessage = serverMessage || 'Session expired or invalid credentials.';
          const isAuthAction = AUTH_PUBLIC_PATHS.some((path) => requestUrl.includes(path));
          if (!isAuthAction) {
            window.dispatchEvent(new CustomEvent(AUTH_EVENTS.UNAUTHORIZED));
          }
          break;
        }
        case 403:
          friendlyMessage =
            serverMessage || 'You do not have permission to perform this action.';
          break;
        case 404:
          friendlyMessage = serverMessage || 'Requested resource was not found.';
          break;
        case 409:
          friendlyMessage = serverMessage || 'A record with these details already exists.';
          break;
        case 500:
          friendlyMessage =
            serverMessage || 'Internal server error. Please try again later.';
          break;
        default:
          friendlyMessage = serverMessage || `Request failed with status ${status}.`;
      }
    }

    error.friendlyMessage = friendlyMessage;
    error.statusCode = status || 0;
    return Promise.reject(error);
  }
);

export default axiosInstance;
