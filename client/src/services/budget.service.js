// client/src/services/budget.service.js
import api from './api.js';

export const budgetService = {
  list: () => api.get('/budgets'),
  create: (payload) => api.post('/budgets', payload),
  update: (id, payload) => api.patch(`/budgets/${id}`, payload),
  remove: (id) => api.delete(`/budgets/${id}`),
};