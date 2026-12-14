// server/prisma/seed.js
import { pathToFileURL } from 'node:url';

const DEFAULT_CATEGORIES = [
  // Expenses
  { name: 'Food & Dining',  type: 'EXPENSE', color: '#ef4444', icon: 'utensils' },
  { name: 'Groceries',      type: 'EXPENSE', color: '#f97316', icon: 'shopping-cart' },
  { name: 'Transport',      type: 'EXPENSE', color: '#eab308', icon: 'car' },
  { name: 'Rent & Utilities', type: 'EXPENSE', color: '#84cc16', icon: 'home' },
  { name: 'Entertainment',  type: 'EXPENSE', color: '#22c55e', icon: 'film' },
  { name: 'Shopping',       type: 'EXPENSE', color: '#14b8a6', icon: 'shopping-bag' },
  { name: 'Health',         type: 'EXPENSE', color: '#06b6d4', icon: 'heart-pulse' },
  { name: 'Other',          type: 'EXPENSE', color: '#64748b', icon: 'tag' },

  // Income
  { name: 'Salary',         type: 'INCOME',  color: '#3b82f6', icon: 'briefcase' },
  { name: 'Freelance',      type: 'INCOME',  color: '#8b5cf6', icon: 'laptop' },
  { name: 'Investments',    type: 'INCOME',  color: '#a855f7', icon: 'trending-up' },
  { name: 'Other Income',   type: 'INCOME',  color: '#ec4899', icon: 'gift' },
];

// NOTE: These are *templates*, not user-owned rows. In Step 3, when a
// user registers, the auth service will clone these into that user's
// account via `createMany`. That keeps each user's categories fully
// independent (they can rename/delete without affecting others).
export const getDefaultCategoryTemplates = () =>
  DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true }));

const main = async () => {
  console.log('🌱  Seeding default category templates...');
  // Nothing to insert into the DB yet — the templates live in code and
  // are instantiated per-user at registration. Kept here as the single
  // source of truth so Step 3 can import it.
  console.log(`✅  ${DEFAULT_CATEGORIES.length} templates ready.`);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}