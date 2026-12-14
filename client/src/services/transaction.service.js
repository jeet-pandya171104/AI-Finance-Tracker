// client/src/services/transaction.service.js
import api from './api.js';

export const transactionService = {
  list: (params = {}) => api.get('/transactions', { params }),
  create: (payload) => api.post('/transactions', payload),
  update: (id, payload) => api.patch(`/transactions/${id}`, payload),
  remove: (id) => api.delete(`/transactions/${id}`),
  summary: (params = {}) => api.get('/transactions/summary', { params }),
};