// server/src/controllers/category.controller.js
import * as categoryService from '../services/category.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories(req.user.id);
  res.json({ success: true, data: { categories } });
});

export const create = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.user.id, req.body);
  res.status(201).json({ success: true, data: { category } });
});

export const update = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(
    req.user.id,
    req.params.id,
    req.body
  );
  res.json({ success: true, data: { category } });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(
    req.user.id,
    req.params.id,
    req.query
  );
  res.json({ success: true, data: result });
});