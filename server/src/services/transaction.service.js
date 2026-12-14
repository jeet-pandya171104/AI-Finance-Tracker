// server/src/services/transaction.service.js
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

const OWNERSHIP = (userId, id) => ({ id, userId });

export const listTransactions = async (userId, { page = 1, limit = 20, type, categoryId, from, to }) => {
  const where = {
    userId,
    ...(type && { type }),
    ...(categoryId && { categoryId }),
    ...((from || to) && {
      date: {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true, color: true, icon: true } },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

export const createTransaction = async (userId, payload) => {
  // If a category is given, confirm it belongs to this user.
  if (payload.categoryId) {
    const owned = await prisma.category.findFirst({
      where: OWNERSHIP(userId, payload.categoryId),
      select: { id: true },
    });
    if (!owned) throw ApiError.badRequest('Category does not exist or does not belong to you');
  }

  return prisma.transaction.create({
    data: { ...payload, userId },
    include: { category: true },
  });
};

export const updateTransaction = async (userId, id, payload) => {
  const existing = await prisma.transaction.findFirst({
    where: OWNERSHIP(userId, id),
    select: { id: true },
  });
  if (!existing) throw ApiError.notFound('Transaction not found');

  if (payload.categoryId) {
    const owned = await prisma.category.findFirst({
      where: OWNERSHIP(userId, payload.categoryId),
      select: { id: true },
    });
    if (!owned) throw ApiError.badRequest('Category does not exist or does not belong to you');
  }

  return prisma.transaction.update({
    where: { id },
    data: payload,
    include: { category: true },
  });
};

export const deleteTransaction = async (userId, id) => {
  const existing = await prisma.transaction.findFirst({
    where: OWNERSHIP(userId, id),
    select: { id: true },
  });
  if (!existing) throw ApiError.notFound('Transaction not found');

  await prisma.transaction.delete({ where: { id } });
};

/**
 * Aggregated dashboard data:
 *   • totalIncome / totalExpense / balance for the range
 *   • expense breakdown per category (for the pie chart)
 *   • daily cash flow (for the line chart)
 */
export const getSummary = async (userId, { from, to }) => {
  const start = from ? new Date(from) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const end = to ? new Date(to) : new Date();

  const where = { userId, date: { gte: start, lte: end } };

  const [totals, byCategory, daily] = await Promise.all([
    // Totals per type
    prisma.transaction.groupBy({
      by: ['type'],
      where,
      _sum: { amount: true },
    }),

    // Expense breakdown by category (pie chart)
    prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { ...where, type: 'EXPENSE' },
      _sum: { amount: true },
    }),

    // Daily cash flow (line chart)
    prisma.$queryRaw`
      SELECT
        DATE(date) AS day,
        SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END) AS income,
        SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) AS expense
      FROM transactions
      WHERE userId = ${userId}
        AND date BETWEEN ${start} AND ${end}
      GROUP BY DATE(date)
      ORDER BY day ASC
    `,
  ]);

  const totalIncome = Number(totals.find((t) => t.type === 'INCOME')?._sum.amount ?? 0);
  const totalExpense = Number(totals.find((t) => t.type === 'EXPENSE')?._sum.amount ?? 0);

  // Resolve category names for the pie chart
  const catIds = byCategory.map((c) => c.categoryId).filter(Boolean);
  const categories = catIds.length
    ? await prisma.category.findMany({
        where: { id: { in: catIds } },
        select: { id: true, name: true, color: true },
      })
    : [];
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const expenseByCategory = byCategory.map((row) => {
    const cat = catMap.get(row.categoryId);
    return {
      categoryId: row.categoryId,
      name: cat?.name ?? 'Uncategorized',
      color: cat?.color ?? '#94a3b8',
      total: Number(row._sum.amount ?? 0),
    };
  });

  return {
    range: { from: start, to: end },
    totals: {
      income: totalIncome,
      expense: totalExpense,
      balance: totalIncome - totalExpense,
    },
    expenseByCategory,
    dailyCashFlow: daily.map((d) => ({
      date: d.day,
      income: Number(d.income ?? 0),
      expense: Number(d.expense ?? 0),
    })),
  };
};