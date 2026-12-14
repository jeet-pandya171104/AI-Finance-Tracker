// client/src/services/ai.service.js
import api from './api.js';

export const aiService = {
  parseReceipt: (text) => api.post('/ai/parse-receipt', { text }),
};