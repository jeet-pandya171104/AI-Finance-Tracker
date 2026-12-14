// client/src/constants/index.js

/**
 * Chart colors are hardcoded hex (not CSS vars) because Recharts
 * passes them straight into SVG presentation attributes, where
 * `hsl(var(--x))` resolution is inconsistent across browsers.
 * Keep these in sync with the --income/--expense tokens in index.css.
 */
export const CHART_COLORS = {
  income: '#16a34a',
  expense: '#ef4444',
  balance: '#3b82f6',
  neutral: '#94a3b8',
};

/**
 * Fallback palette for pie slices whose category has no color set.
 * Ordered to maximize adjacent-slice contrast.
 */
export const PIE_FALLBACK_PALETTE = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#a855f7',
  '#ec4899',
];

export const TRANSACTION_TYPES = { INCOME: 'INCOME', EXPENSE: 'EXPENSE' };