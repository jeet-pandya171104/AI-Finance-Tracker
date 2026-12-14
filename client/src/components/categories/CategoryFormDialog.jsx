// client/src/components/categories/CategoryFormDialog.jsx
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
import { IconColorPicker } from './IconColorPicker.jsx';

const DEFAULT_FORM = {
  name: '',
  type: 'EXPENSE',
  color: '#6366f1',
  icon: 'tag',
};

const inputClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/**
 * One component, two modes:
 *   open + initialValues  → edit
 *   open + no initial      → create
 * Type is locked to the initialValues.type in edit mode.
 */
export const CategoryFormDialog = ({
  open,
  onOpenChange,
  initialValues,
  submitting,
  onSubmit,
}) => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const isEdit = !!initialValues;

  useEffect(() => {
    if (!open) return;
    setForm({ ...DEFAULT_FORM, ...initialValues });
  }, [open, initialValues]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    // In edit mode we drop `type` — the backend rejects it anyway.
    const payload = isEdit
      ? { name: form.name, color: form.color, icon: form.icon }
      : form;
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit category' : 'New category'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update the name, color, or icon.'
              : 'Create a new category to organize your transactions.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cat-name">Name</Label>
            <Input
              id="cat-name"
              autoFocus
              required
              maxLength={64}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Coffee"
            />
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="cat-type">Type</Label>
              <select
                id="cat-type"
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value }))
                }
                className={inputClass}
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
              <p className="text-xs text-muted-foreground">
                Type can't be changed after creation.
              </p>
            </div>
          )}

          <IconColorPicker
            icon={form.icon}
            color={form.color}
            onIconChange={(icon) => setForm((p) => ({ ...p, icon }))}
            onColorChange={(color) => setForm((p) => ({ ...p, color }))}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !form.name.trim()}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create category'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};