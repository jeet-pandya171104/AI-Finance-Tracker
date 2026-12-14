// client/src/components/transactions/TransactionForm.jsx
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const EMPTY = {
  amount: '',
  type: 'EXPENSE',
  categoryId: '',
  description: '',
  merchant: '',
  date: new Date().toISOString().slice(0, 10),
};

/**
 * Reusable transaction form.
 * Props:
 *   initialValues?: object  — pre-fill for edit mode
 *   categories: array       — full category list (both types)
 *   submitting: bool
 *   onSubmit: (payload) => void
 *   onCancel: () => void
 */
export const TransactionForm = ({
  initialValues,
  categories = [],
  submitting = false,
  onSubmit,
  onCancel,
}) => {
  const [form, setForm] = useState({ ...EMPTY, ...initialValues });

  // Reset internal state when the caller swaps initialValues
  // (e.g. opening the edit dialog for a different row).
  useEffect(() => {
    setForm({ ...EMPTY, ...initialValues });
  }, [initialValues]);

  const handle = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    onSubmit({
      amount,
      type: form.type,
      categoryId: form.categoryId || null,
      description: form.description || null,
      merchant: form.merchant || null,
      date: new Date(form.date).toISOString(),
    });
  };

  const filteredCategories = categories.filter((c) => c.type === form.type);
  const inputClass =
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tx-amount">Amount</Label>
          <Input
            id="tx-amount"
            type="number"
            step="0.01"
            min="0"
            required
            value={form.amount}
            onChange={handle('amount')}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-type">Type</Label>
          <select
            id="tx-type"
            value={form.type}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, type: e.target.value, categoryId: '' }))
            }
            className={inputClass}
          >
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-category">Category</Label>
          <select
            id="tx-category"
            value={form.categoryId}
            onChange={handle('categoryId')}
            className={inputClass}
          >
            <option value="">Uncategorized</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-date">Date</Label>
          <Input id="tx-date" type="date" value={form.date} onChange={handle('date')} />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="tx-description">Description</Label>
          <Input
            id="tx-description"
            value={form.description}
            onChange={handle('description')}
            placeholder="Optional"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="tx-merchant">Merchant</Label>
          <Input
            id="tx-merchant"
            value={form.merchant}
            onChange={handle('merchant')}
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save
        </Button>
      </div>
    </form>
  );
};