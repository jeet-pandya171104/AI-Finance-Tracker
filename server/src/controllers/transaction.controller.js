// server/src/controllers/transaction.controller.js
import * as txService from '../services/transaction.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const result = await txService.listTransactions(req.user.id, req.validatedQuery);
  res.json({ success: true, data: result });
});

export const create = asyncHandler(async (req, res) => {
  const tx = await txService.createTransaction(req.user.id, req.body);
  res.status(201).json({ success: true, data: { transaction: tx } });
});

export const update = asyncHandler(async (req, res) => {
  const tx = await txService.updateTransaction(req.user.id, req.params.id, req.body);
  res.json({ success: true, data: { transaction: tx } });
});

export const remove = asyncHandler(async (req, res) => {
  await txService.deleteTransaction(req.user.id, req.params.id);
  res.status(204).send();
});

export const summary = asyncHandler(async (req, res) => {
  const data = await txService.getSummary(req.user.id, req.validatedQuery);
  res.json({ success: true, data });
});