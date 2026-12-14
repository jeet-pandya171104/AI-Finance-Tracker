// client/src/services/category.service.js
import api from './api.js';

export const categoryService = {
  list: () => api.get('/categories'),
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.patch(`/categories/${id}`, payload),
  remove: (id, { reassignTo } = {}) =>
    api.delete(`/categories/${id}`, {
      params: reassignTo ? { reassignTo } : {},
    }),
};