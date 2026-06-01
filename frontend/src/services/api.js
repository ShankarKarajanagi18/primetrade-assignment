import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear local storage and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)  => api.post('/auth/register', data),
  login:    (data)  => api.post('/auth/login', data),
  getMe:    ()      => api.get('/auth/me'),
};

// ── Tasks ─────────────────────────────────────────────────────────────────────
export const taskAPI = {
  list:   (params) => api.get('/tasks', { params }),
  get:    (id)     => api.get(`/tasks/${id}`),
  create: (data)   => api.post('/tasks', data),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
  delete: (id)     => api.delete(`/tasks/${id}`),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  stats:        ()        => api.get('/admin/stats'),
  users:        (params)  => api.get('/admin/users', { params }),
  updateRole:   (id, role)   => api.patch(`/admin/users/${id}/role`, { role }),
  toggleStatus: (id)      => api.patch(`/admin/users/${id}/status`),
  deleteUser:   (id)      => api.delete(`/admin/users/${id}`),
};

export default api;
