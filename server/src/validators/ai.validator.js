// server/src/validators/ai.validator.js
import Joi from 'joi';

export const parseReceiptSchema = Joi.object({
  text: Joi.string().min(3).max(500).trim().required(),
});