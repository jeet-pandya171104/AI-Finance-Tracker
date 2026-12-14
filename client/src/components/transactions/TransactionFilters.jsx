// client/src/components/transactions/TransactionFilters.jsx
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

const inputClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/**
 * Controlled filter bar.
 * Props:
 *   filters: { type, categoryId, from, to }
 *   categories: array
 *   onChange: (partialFilters) => void
 *   onReset: () => void
 */
export const TransactionFilters = ({ filters, categories, onChange, onReset }) => {
  const hasActive =
    filters.type || filters.categoryId || filters.from || filters.to;

  // Only show categories matching the selected type (or all if no type).
  const visibleCategories = filters.type
    ? categories.filter((c) => c.type === filters.type)
    : categories;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="f-type">Type</Label>
            <select
              id="f-type"
              value={filters.type ?? ''}
              onChange={(e) =>
                onChange({ type: e.target.value || undefined, categoryId: undefined })
              }
              className={inputClass}
            >
              <option value="">All types</option>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="f-category">Category</Label>
            <select
              id="f-category"
              value={filters.categoryId ?? ''}
              onChange={(e) => onChange({ categoryId: e.target.value || undefined })}
              className={inputClass}
            >
              <option value="">All categories</option>
              {visibleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="f-from">From</Label>
            <Input
              id="f-from"
              type="date"
              value={filters.from ?? ''}
              onChange={(e) => onChange({ from: e.target.value || undefined })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="f-to">To</Label>
            <Input
              id="f-to"
              type="date"
              value={filters.to ?? ''}
              onChange={(e) => onChange({ to: e.target.value || undefined })}
            />
          </div>
        </div>

        {hasActive && (
          <div className="mt-4 flex justify-end">
            <Button variant="ghost" size="sm" onClick={onReset}>
              <X className="mr-1 h-4 w-4" />
              Clear filters
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};