// client/src/components/budgets/BudgetProgressBar.jsx
import { cn } from '@/lib/utils';

const STATUS_STYLES = {
  ok: { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
  warning: { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' },
  exceeded: { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' },
};

export const BudgetProgressBar = ({ percentage = 0, status = 'ok', className }) => {
  const clamped = Math.min(Math.max(percentage, 0), 1);
  const styles = STATUS_STYLES[status] ?? STATUS_STYLES.ok;

  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}>
      <div
        className={cn('h-full transition-all duration-300', styles.bar)}
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  );
};

export const statusTextClass = (status) =>
  (STATUS_STYLES[status] ?? STATUS_STYLES.ok).text;