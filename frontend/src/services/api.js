import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const register = (userData) => api.post('/user/create', userData);
export const login = (credentials) => api.post('/user/verify', credentials);

// Summary API
export const createSummary = (summaryData) => api.post('/summary/create', summaryData);
export const uploadFile = (formData) => {
  return api.post('/summary/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
export const getUserSummaries = (userId) => api.get(`/user/${userId}/summaries`);
export const getSummary = (summaryId) => api.get(`/summary/${summaryId}`);
export const deleteSummary = (summaryId) => api.delete(`/summary/${summaryId}`);
export const regenerateSummary = (summaryId, feedback) => 
  api.post(`/summary/regenerate/${summaryId}`, { feedback });
export const shareSummary = (summaryId, recipientEmail) => 
  api.post('/summary/share', { summary_id: summaryId, recipient_email: recipientEmail });
export const getSharedSummaries = (userId) => api.get(`/user/${userId}/shared-summaries`);

export default api;
