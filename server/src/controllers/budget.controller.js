// server/src/controllers/budget.controller.js
import * as budgetService from '../services/budget.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const budgets = await budgetService.listBudgets(req.user.id);
  res.json({ success: true, data: { budgets } });
});

export const create = asyncHandler(async (req, res) => {
  const budget = await budgetService.createBudget(req.user.id, req.body);
  res.status(201).json({ success: true, data: { budget } });
});

export const update = asyncHandler(async (req, res) => {
  const budget = await budgetService.updateBudget(
    req.user.id,
    req.params.id,
    req.body
  );
  res.json({ success: true, data: { budget } });
});

export const remove = asyncHandler(async (req, res) => {
  await budgetService.deleteBudget(req.user.id, req.params.id);
  res.status(204).send();
});