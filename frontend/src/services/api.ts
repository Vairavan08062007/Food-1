import axios from 'axios';

// ─── Axios instance ────────────────────────────────────────────────────────
// Uses Vite proxy: /api/* → http://localhost:8000/*
// This completely avoids CORS preflight issues in development.
const api = axios.create({
  baseURL: '/api',   // Proxied by Vite → FastAPI
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request interceptor – attach JWT if stored ───────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor – handle 401 globally ───────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ──────────────────────────────────────────────────────────────

export const authAPI = {
  /** Login – sends JSON, stores JWT in localStorage */
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const data = response.data;
    // Store token and user info
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('user', JSON.stringify({
      user_id: data.user_id,
      full_name: data.full_name,
      role: data.role,
      status: data.status,
    }));
    return data;
  },

  /** Register Donor – multipart/form-data */
  registerDonor: async (formData: FormData) => {
    const response = await api.post('/auth/register/donor', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /** Register Receiver – multipart/form-data */
  registerReceiver: async (formData: FormData) => {
    const response = await api.post('/auth/register/receiver', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /** Register Volunteer – multipart/form-data */
  registerVolunteer: async (formData: FormData) => {
    const response = await api.post('/auth/register/volunteer', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /** Forgot password */
  forgotPassword: async (email: string) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  /** Reset password with token */
  resetPassword: async (token: string, new_password: string, confirm_password: string) => {
    const response = await api.post('/auth/reset-password', {
      token,
      new_password,
      confirm_password,
    });
    return response.data;
  },

  /** Logout – clears localStorage */
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },

  /** Get current user from localStorage */
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /** Check if user is authenticated */
  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },
};

export default api;
