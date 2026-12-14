// server/src/validators/transaction.validator.js
import Joi from 'joi';

export const createTransactionSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  type: Joi.string().valid('INCOME', 'EXPENSE').required(),
  categoryId: Joi.string().allow(null).optional(),
  description: Joi.string().max(255).allow('', null).optional(),
  merchant: Joi.string().max(128).allow('', null).optional(),
  date: Joi.date().iso().default(() => new Date()),
  source: Joi.string().valid('MANUAL', 'AI', 'IMPORT').default('MANUAL'),
  aiConfidence: Joi.number().min(0).max(1).allow(null).optional(),
});

export const updateTransactionSchema = createTransactionSchema
  .fork(['amount', 'type'], (s) => s.optional())
  .min(1);

export const listTransactionsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  type: Joi.string().valid('INCOME', 'EXPENSE').optional(),
  categoryId: Joi.string().optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
});

export const summaryQuerySchema = Joi.object({
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
});