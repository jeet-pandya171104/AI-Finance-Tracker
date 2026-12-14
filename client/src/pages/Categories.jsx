// client/src/pages/Categories.jsx
import { useState } from 'react';
import { Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCategories } from '@/hooks/useCategories.js';
import { categoryService } from '@/services/category.service.js';
import { CategoryCard } from '@/components/categories/CategoryCard.jsx';
import { CategoryFormDialog } from '@/components/categories/CategoryFormDialog.jsx';
import { DeleteCategoryDialog } from '@/components/categories/DeleteCategoryDialog.jsx';

const Group = ({ title, icon: Icon, categories, onEdit, onDelete }) => (
  <section className="space-y-3">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title} ({categories.length})
      </h2>
    </div>
    {categories.length === 0 ? (
      <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        No {title.toLowerCase()} categories yet.
      </p>
    ) : (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <CategoryCard key={c.id} category={c} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    )}
  </section>
);

const Categories = () => {
  const { categories, loading, error, refetch } = useCategories();

  // ─── Create / Edit ───────────────────────────────
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await categoryService.update(editing.id, payload);
        toast.success('Category updated');
      } else {
        await categoryService.create(payload);
        toast.success('Category created');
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

  // ─── Delete (two-stage) ──────────────────────────
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const [conflict, setConflict] = useState(null); // { count } when 409

  const closeDelete = () => {
    setDeleting(null);
    setConflict(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await categoryService.remove(deleting.id);
      toast.success('Category deleted');
      closeDelete();
      refetch();
    } catch (err) {
      // Backend 409 → switch dialog to reassign stage.
      if (err.status === 409) {
        setConflict({ count: err.details?.transactionCount ?? 0 });
      } else {
        toast.error(err.message);
      }
    } finally {
      setDeletePending(false);
    }
  };

  const handleReassignAndDelete = async (reassignTo) => {
    if (!deleting || !reassignTo) return;
    setDeletePending(true);
    try {
      const res = await categoryService.remove(deleting.id, { reassignTo });
      toast.success(
        `Moved ${res.data.reassigned} transaction${res.data.reassigned === 1 ? '' : 's'} and deleted`
      );
      closeDelete();
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeletePending(false);
    }
  };

  // ─── Render ──────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[72px] w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  const expenses = categories.filter((c) => c.type === 'EXPENSE');
  const income = categories.filter((c) => c.type === 'INCOME');

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">
            Organize your transactions your way.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          New category
        </Button>
      </div>

      <Group
        title="Expenses"
        icon={TrendingDown}
        categories={expenses}
        onEdit={openEdit}
        onDelete={setDeleting}
      />
      <Group
        title="Income"
        icon={TrendingUp}
        categories={income}
        onEdit={openEdit}
        onDelete={setDeleting}
      />

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        initialValues={editing}
        submitting={saving}
        onSubmit={handleSubmit}
      />

      <DeleteCategoryDialog
        category={deleting}
        categories={categories}
        open={!!deleting}
        onOpenChange={(open) => !open && closeDelete()}
        pending={deletePending}
        conflict={conflict}
        onConfirm={handleConfirmDelete}
        onReassign={handleReassignAndDelete}
      />
    </div>
  );
};

export default Categories;