// server/src/services/budget.service.js
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Compute the current calendar window for a given period,
 * relative to `now`. All windows are half-open [from, to).
 */
export const getCurrentPeriodWindow = (period, now = new Date()) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  switch (period) {
    case 'WEEKLY': {
      const dow = now.getDay(); // 0 = Sunday
      const daysSinceMonday = (dow + 6) % 7;
      const from = new Date(y, m, d - daysSinceMonday, 0, 0, 0, 0);
      const to = new Date(from);
      to.setDate(to.getDate() + 7);
      return { from, to };
    }
    case 'MONTHLY': {
      return {
        from: new Date(y, m, 1, 0, 0, 0, 0),
        to: new Date(y, m + 1, 1, 0, 0, 0, 0),
      };
    }
    case 'QUARTERLY': {
      const q = Math.floor(m / 3);
      return {
        from: new Date(y, q * 3, 1, 0, 0, 0, 0),
        to: new Date(y, q * 3 + 3, 1, 0, 0, 0, 0),
      };
    }
    case 'YEARLY': {
      return {
        from: new Date(y, 0, 1, 0, 0, 0, 0),
        to: new Date(y + 1, 0, 1, 0, 0, 0, 0),
      };
    }
    default:
      throw new Error(`Unsupported budget period: ${period}`);
  }
};

const PERIOD_LABEL = {
  WEEKLY: 'This week',
  MONTHLY: 'This month',
  QUARTERLY: 'This quarter',
  YEARLY: 'This year',
};

/**
 * Given a budget row + its category, compute the spent amount
 * for the current period window.
 */
const computeSpend = async (userId, budget) => {
  const { from, to } = getCurrentPeriodWindow(budget.period);

  const agg = await prisma.transaction.aggregate({
    where: {
      userId,
      categoryId: budget.categoryId,
      type: budget.category.type, // match the category's semantic
      date: { gte: from, lt: to },
    },
    _sum: { amount: true },
  });

  const spent = Number(agg._sum.amount ?? 0);
  const limit = Number(budget.amount);
  const remaining = limit - spent;
  const percentage = limit > 0 ? spent / limit : 0;

  let status = 'ok';
  if (percentage >= 1) status = 'exceeded';
  else if (percentage >= 0.8) status = 'warning';

  return {
    id: budget.id,
    amount: limit,
    period: budget.period,
    periodLabel: PERIOD_LABEL[budget.period],
    periodStart: from,
    periodEnd: to,
    category: {
      id: budget.category.id,
      name: budget.category.name,
      color: budget.category.color,
      icon: budget.category.icon,
      type: budget.category.type,
    },
    spent,
    remaining,
    percentage,
    status,
    createdAt: budget.createdAt,
  };
};

export const listBudgets = async (userId) => {
  const budgets = await prisma.budget.findMany({
    where: { userId },
    include: {
      category: {
        select: { id: true, name: true, color: true, icon: true, type: true },
      },
    },
    orderBy: [{ period: 'asc' }, { createdAt: 'asc' }],
  });

  const enriched = await Promise.all(budgets.map((b) => computeSpend(userId, b)));

  // Sort so the ones closest to their limit (or over) rise to the top.
  enriched.sort((a, b) => b.percentage - a.percentage);
  return enriched;
};

export const createBudget = async (userId, payload) => {
  // Ownership + type check on the category.
  const category = await prisma.category.findFirst({
    where: { id: payload.categoryId, userId },
    select: { id: true, type: true, name: true },
  });
  if (!category) throw ApiError.badRequest('Category not found');
  if (category.type !== 'EXPENSE') {
    throw ApiError.badRequest('Budgets can only be set for expense categories');
  }

  // Enforce one active rule per (category, period) at the service layer.
  const existing = await prisma.budget.findFirst({
    where: { userId, categoryId: payload.categoryId, period: payload.period },
    select: { id: true },
  });
  if (existing) {
    throw ApiError.conflict(
      `You already have a ${payload.period.toLowerCase()} budget for "${category.name}". Edit it instead.`
    );
  }

  const created = await prisma.budget.create({
    data: {
      userId,
      categoryId: payload.categoryId,
      amount: payload.amount,
      period: payload.period,
      startDate: new Date(),
    },
    include: { category: true },
  });

  return computeSpend(userId, created);
};

export const updateBudget = async (userId, id, payload) => {
  const budget = await prisma.budget.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!budget) throw ApiError.notFound('Budget not found');

  const updated = await prisma.budget.update({
    where: { id },
    data: { amount: payload.amount },
    include: { category: true },
  });

  return computeSpend(userId, updated);
};

export const deleteBudget = async (userId, id) => {
  const budget = await prisma.budget.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!budget) throw ApiError.notFound('Budget not found');

  await prisma.budget.delete({ where: { id } });
};