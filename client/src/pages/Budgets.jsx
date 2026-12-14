// client/src/pages/Budgets.jsx
import { useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useBudgets } from '@/hooks/useBudgets.js';
import { useCategories } from '@/hooks/useCategories.js';
import { budgetService } from '@/services/budget.service.js';
import { BudgetCard } from '@/components/budgets/BudgetCard.jsx';
import { BudgetFormDialog } from '@/components/budgets/BudgetFormDialog.jsx';

const PERIOD_ORDER = ['WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'];
const PERIOD_LABEL = {
  WEEKLY: 'Weekly budgets',
  MONTHLY: 'Monthly budgets',
  QUARTERLY: 'Quarterly budgets',
  YEARLY: 'Yearly budgets',
};

const Budgets = () => {
  const { budgets, loading, error, refetch } = useBudgets();
  const { categories } = useCategories();

  // ─── Create / Edit ────────────────────────────────
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (budget) => {
    setEditing(budget);
    setFormOpen(true);
  };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await budgetService.update(editing.id, payload);
        toast.success('Budget updated');
      } else {
        await budgetService.create(payload);
        toast.success('Budget created');
      }
      setFormOpen(false);
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete ────────────────────────────────────────
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await budgetService.remove(deleting.id);
      toast.success('Budget deleted');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletePending(false);
    }
  };

  // ─── Render ────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  const grouped = PERIOD_ORDER.reduce((acc, p) => {
    acc[p] = budgets.filter((b) => b.period === p);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
          <p className="text-muted-foreground">
            Set spending limits and track them in real time.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          New budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-12 text-center">
          <Target className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No budgets yet. Create one to start tracking your spending.
          </p>
          <Button variant="outline" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Create your first budget
          </Button>
        </div>
      ) : (
        PERIOD_ORDER.map((period) => {
          const list = grouped[period];
          if (list.length === 0) return null;
          return (
            <section key={period} className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {PERIOD_LABEL[period]} ({list.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((b) => (
                  <BudgetCard
                    key={b.id}
                    budget={b}
                    onEdit={openEdit}
                    onDelete={setDeleting}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}

      <BudgetFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        initialValues={editing}
        categories={categories}
        submitting={saving}
        onSubmit={handleSubmit}
      />

      <AlertDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this budget?</AlertDialogTitle>
            <AlertDialogDescription>
              The {deleting?.period.toLowerCase()} budget for{' '}
              "{deleting?.category.name}" will be removed. Your transactions are
              not affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletePending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deletePending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deletePending ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Budgets;