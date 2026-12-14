// client/src/components/budgets/BudgetFormDialog.jsx
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCategoryIcon } from '@/constants/categoryPresets.js';

const DEFAULT_FORM = {
  categoryId: '',
  amount: '',
  period: 'MONTHLY',
};

const PERIODS = [
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'YEARLY', label: 'Yearly' },
];

const inputClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

export const BudgetFormDialog = ({
  open,
  onOpenChange,
  initialValues,
  categories,
  submitting,
  onSubmit,
}) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const isEdit = !!initialValues;

  useEffect(() => {
    if (!open) return;
    if (initialValues) {
      setForm({
        categoryId: initialValues.category.id,
        amount: String(initialValues.amount),
        period: initialValues.period,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [open, initialValues]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (!form.categoryId) return;

    // On edit, only the amount is mutable.
    onSubmit(
      isEdit
        ? { amount }
        : { categoryId: form.categoryId, amount, period: form.period }
    );
  };

  // Only expense categories can be budgeted against.
  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE');

  // When editing, we exclude other categories from the picker entirely.
  // The category is fixed, period is fixed, only the amount moves.
  const canSubmit = form.categoryId && Number(form.amount) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit budget' : 'New budget'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Change the limit for this category.'
              : 'Set a spending limit for a category and period.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget-category">Category</Label>
            {isEdit ? (
              <div className="flex h-10 items-center gap-2 rounded-md border bg-muted/40 px-3 text-sm">
                {(() => {
                  const Icon = getCategoryIcon(initialValues.category.icon);
                  return (
                    <>
                      <Icon
                        className="h-4 w-4"
                        style={{ color: initialValues.category.color }}
                      />
                      <span>{initialValues.category.name}</span>
                    </>
                  );
                })()}
              </div>
            ) : (
              <select
                id="budget-category"
                value={form.categoryId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoryId: e.target.value }))
                }
                className={inputClass}
                required
              >
                <option value="">Choose a category…</option>
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="budget-period">Period</Label>
              <select
                id="budget-period"
                value={form.period}
                onChange={(e) =>
                  setForm((p) => ({ ...p, period: e.target.value }))
                }
                className={inputClass}
              >
                {PERIODS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="budget-amount">Limit amount</Label>
            <Input
              id="budget-amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              autoFocus
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              placeholder="e.g. 300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !canSubmit}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create budget'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};