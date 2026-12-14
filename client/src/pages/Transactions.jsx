// client/src/pages/Transactions.jsx
import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { useTransactions } from '@/hooks/useTransactions.js';
import { useCategories } from '@/hooks/useCategories.js';
import { transactionService } from '@/services/transaction.service.js';
import { TransactionForm } from '@/components/transactions/TransactionForm.jsx';
import { TransactionFilters } from '@/components/transactions/TransactionFilters.jsx';
import { TransactionList } from '@/components/transactions/TransactionList.jsx';
import { TransactionPagination } from '@/components/transactions/TransactionPagination.jsx';

const PAGE_SIZE = 15;

const Transactions = () => {
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);

  // Reset to page 1 whenever filters change — otherwise you land on an
  // empty page 3 when the filtered set has fewer results.
  const handleFilterChange = (partial) => {
    setFilters((prev) => ({ ...prev, ...partial }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({});
    setPage(1);
  };

  const { items, pagination, loading, error, refetch } = useTransactions({
    ...filters,
    page,
    limit: PAGE_SIZE,
  });

  const { categories } = useCategories();

  // ─── Create ──────────────────────────────────────
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (payload) => {
    setCreating(true);
    try {
      await transactionService.create(payload);
      toast.success('Transaction created');
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  // ─── Edit ────────────────────────────────────────
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (payload) => {
    if (!editing) return;
    setSaving(true);
    try {
      await transactionService.update(editing.id, payload);
      toast.success('Transaction updated');
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete ──────────────────────────────────────
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await transactionService.remove(deleting.id);
      toast.success('Transaction deleted');
      setDeleting(null);
      // If we just removed the only item on the last page,
      // step back a page so we don't land on an empty view.
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
      else refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletePending(false);
    }
  };

  // Pre-fill for the edit dialog (dates need to be yyyy-mm-dd for <input>).
  const editInitial = useMemo(() => {
    if (!editing) return undefined;
    return {
      amount: String(editing.amount),
      type: editing.type,
      categoryId: editing.categoryId ?? '',
      description: editing.description ?? '',
      merchant: editing.merchant ?? '',
      date: new Date(editing.date).toISOString().slice(0, 10),
    };
  }, [editing]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">
            Browse, filter, and manage every entry.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New transaction
        </Button>
      </div>

      <TransactionFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={resetFilters}
      />

      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <TransactionList
        items={items}
        loading={loading}
        onEdit={setEditing}
        onDelete={setDeleting}
      />

      <TransactionPagination pagination={pagination} onPageChange={setPage} />

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New transaction</DialogTitle>
            <DialogDescription>Record a new income or expense.</DialogDescription>
          </DialogHeader>
          <TransactionForm
            categories={categories}
            submitting={creating}
            onSubmit={handleCreate}
            onCancel={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit transaction</DialogTitle>
            <DialogDescription>Update the details below.</DialogDescription>
          </DialogHeader>
          {editing && (
            <TransactionForm
              initialValues={editInitial}
              categories={categories}
              submitting={saving}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. "{deleting?.description || deleting?.merchant || 'Untitled'}"
              will be permanently removed.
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

export default Transactions;