// server/src/controllers/ai.controller.js
import * as aiService from '../services/ai.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const parseReceipt = asyncHandler(async (req, res) => {
  const parsed = await aiService.parseNaturalLanguage(req.user.id, req.body.text);
  res.json({ success: true, data: { parsed } });
});