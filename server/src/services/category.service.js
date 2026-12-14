// server/src/services/category.service.js
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export const listCategories = async (userId) =>
  prisma.category.findMany({
    where: { userId },
    orderBy: [{ type: 'asc' }, { name: 'asc' }],
    include: {
      // Small counts so the UI can show "12 transactions" per category.
      _count: { select: { transactions: true } },
    },
  });

export const createCategory = async (userId, payload) => {
  const existing = await prisma.category.findFirst({
    where: { userId, name: payload.name, type: payload.type },
    select: { id: true },
  });
  if (existing) {
    throw ApiError.conflict(
      `You already have a ${payload.type.toLowerCase()} category named "${payload.name}"`
    );
  }

  try {
    return await prisma.category.create({
      data: { ...payload, userId },
    });
  } catch (err) {
    // The @@unique([userId, name, type]) constraint fires P2002.
    // errorHandler translates to 409, but we want a friendlier message.
    if (err.code === 'P2002') {
      throw ApiError.conflict(
        `You already have a ${payload.type.toLowerCase()} category named "${payload.name}"`
      );
    }
    throw err;
  }
};

export const updateCategory = async (userId, id, payload) => {
  const existing = await prisma.category.findFirst({
    where: { id, userId },
    select: { id: true, name: true, type: true },
  });
  if (!existing) throw ApiError.notFound('Category not found');

  // If the name is changing, check for a collision with a sibling.
  if (payload.name && payload.name !== existing.name) {
    const clash = await prisma.category.findFirst({
      where: {
        userId,
        name: payload.name,
        type: existing.type,
        NOT: { id },
      },
      select: { id: true },
    });
    if (clash) {
      throw ApiError.conflict(
        `A ${existing.type.toLowerCase()} category named "${payload.name}" already exists`
      );
    }
  }

  return prisma.category.update({
    where: { id },
    data: payload,
  });
};

export const deleteCategory = async (userId, id, { reassignTo } = {}) => {
  const category = await prisma.category.findFirst({
    where: { id, userId },
    select: { id: true, type: true, name: true },
  });
  if (!category) throw ApiError.notFound('Category not found');

  const txCount = await prisma.transaction.count({
    where: { userId, categoryId: id },
  });

  // Case A: no transactions → simple delete.
  if (txCount === 0) {
    await prisma.category.delete({ where: { id } });
    return { deleted: true, reassigned: 0 };
  }

  // Case B: has transactions but no reassign target → block with count.
  if (!reassignTo) {
    throw new ApiError(
      409,
      `This category is used by ${txCount} transaction${txCount === 1 ? '' : 's'}.`,
      { transactionCount: txCount, code: 'CATEGORY_IN_USE' }
    );
  }

  // Case C: reassign then delete, in a single transaction.
  const target = await prisma.category.findFirst({
    where: { id: reassignTo, userId },
    select: { id: true, type: true },
  });
  if (!target) throw ApiError.badRequest('Reassign target category not found');
  if (target.type !== category.type) {
    throw ApiError.badRequest(
      'Cannot reassign transactions to a category of a different type'
    );
  }

  const [, deleted] = await prisma.$transaction([
    prisma.transaction.updateMany({
      where: { userId, categoryId: id },
      data: { categoryId: reassignTo },
    }),
    prisma.category.delete({ where: { id } }),
  ]);

  return { deleted: !!deleted, reassigned: txCount };
};