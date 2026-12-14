// server/src/validators/budget.validator.js
import Joi from 'joi';

export const createBudgetSchema = Joi.object({
  categoryId: Joi.string().required(),
  amount: Joi.number().positive().precision(2).required(),
  period: Joi.string()
    .valid('WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY')
    .default('MONTHLY'),
});

export const updateBudgetSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
});