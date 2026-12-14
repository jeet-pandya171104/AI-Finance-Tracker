// server/src/validators/category.validator.js
import Joi from 'joi';

// Curated palette — matches the CSS token palette in index.css.
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(64).required(),
  type: Joi.string().valid('INCOME', 'EXPENSE').required(),
  color: Joi.string().regex(HEX_COLOR).default('#6366f1'),
  icon: Joi.string().trim().max(32).default('tag'),
});

export const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(64).optional(),
  // Type cannot be changed — would orphan transaction semantics.
  color: Joi.string().regex(HEX_COLOR).optional(),
  icon: Joi.string().trim().max(32).optional(),
}).min(1);

export const deleteCategoryQuerySchema = Joi.object({
  reassignTo: Joi.string().optional(),
});