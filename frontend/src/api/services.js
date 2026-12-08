import { api } from './client.js';

export const authApi = {
  login: (data) => api('/auth/login', { method: 'POST', body: data }),
  register: (data) => api('/auth/register', { method: 'POST', body: data }),
  me: () => api('/auth/me'),
};

export const itemsApi = {
  categories: () => api('/categories'),
  list: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
    return api(`/items?${qs}`);
  },
  get: (id) => api(`/items/${id}`),
  /** formData: FormData com os campos do item e (opcional) "image" */
  create: (formData) => api('/items', { method: 'POST', body: formData }),
  update: (id, data) => api(`/items/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => api(`/items/${id}`, { method: 'DELETE' }),
  contact: (id, content) => api(`/items/${id}/conversations`, { method: 'POST', body: { content } }),
};

export const conversationsApi = {
  list: () => api('/conversations'),
  get: (id) => api(`/conversations/${id}`),
  send: (id, content) => api(`/conversations/${id}/messages`, { method: 'POST', body: { content } }),
  remove: (id) => api(`/conversations/${id}`, { method: 'DELETE' }),
};

export const accountApi = {
  get: () => api('/account'),
  remove: (password) => api('/account', { method: 'DELETE', body: { password } }),
};
