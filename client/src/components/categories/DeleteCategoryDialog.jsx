// client/src/components/categories/DeleteCategoryDialog.jsx
import { useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const inputClass =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/**
 * Two-stage delete flow.
 * Stage 1 ("confirm")   → try DELETE without reassignTo.
 * Stage 2 ("reassign")  → user picks a target category, then DELETE with ?reassignTo.
 */
export const DeleteCategoryDialog = ({
  category,
  categories,
  open,
  onOpenChange,
  pending,
  conflict,        // null | { count: number }
  onConfirm,
  onReassign,
}) => {
  const [reassignTo, setReassignTo] = useState('');

  // Reset the target when the dialog closes.
  const handleClose = (next) => {
    if (!next) setReassignTo('');
    onOpenChange(next);
  };

  const eligibleTargets = categories.filter(
    (c) => c.id !== category?.id && c.type === category?.type
  );

  const stage = conflict ? 'reassign' : 'confirm';

  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <AlertDialogContent>
        {stage === 'confirm' && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{category?.name}"?</AlertDialogTitle>
              <AlertDialogDescription>
                This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
              <Button
                onClick={onConfirm}
                disabled={pending}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Delete
              </Button>
            </AlertDialogFooter>
          </>
        )}

        {stage === 'reassign' && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Reassign transactions
              </AlertDialogTitle>
              <AlertDialogDescription>
                "{category?.name}" is used by{' '}
                <span className="font-medium text-foreground">{conflict.count}</span>{' '}
                transaction{conflict.count === 1 ? '' : 's'}. Pick another category
                to move them to before deleting.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-2 py-2">
              <Label htmlFor="reassign">Reassign to</Label>
              {eligibleTargets.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  You have no other {category?.type.toLowerCase()} categories to
                  reassign to. Create one first.
                </p>
              ) : (
                <select
                  id="reassign"
                  value={reassignTo}
                  onChange={(e) => setReassignTo(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Choose a category…</option>
                  {eligibleTargets.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
              <Button
                onClick={() => onReassign(reassignTo)}
                disabled={pending || !reassignTo}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Move & delete
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
};