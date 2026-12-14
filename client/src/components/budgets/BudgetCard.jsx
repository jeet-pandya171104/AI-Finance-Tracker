// client/src/components/budgets/BudgetCard.jsx
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BudgetProgressBar, statusTextClass } from './BudgetProgressBar.jsx';
import { getCategoryIcon } from '@/constants/categoryPresets.js';
import { formatCurrency } from '@/lib/formatters.js';
import { cn } from '@/lib/utils';

const STATUS_BADGE = {
  ok: { label: 'On track', className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  warning: { label: 'Close to limit', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  exceeded: { label: 'Over budget', className: 'bg-rose-500/10 text-rose-700 dark:text-rose-400' },
};

export const BudgetCard = ({ budget, onEdit, onDelete }) => {
  const Icon = getCategoryIcon(budget.category.icon);
  const pctDisplay = Math.round(budget.percentage * 100);
  const badge = STATUS_BADGE[budget.status];

  return (
    <div className="rounded-lg border bg-card p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${budget.category.color}20` }}
        >
          <Icon className="h-5 w-5" style={{ color: budget.category.color }} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium">{budget.category.name}</p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(budget)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit amount
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(budget)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {budget.periodLabel}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-baseline justify-between text-sm">
          <span className="tabular-nums">
            <span className={cn('font-semibold', statusTextClass(budget.status))}>
              {formatCurrency(budget.spent)}
            </span>
            <span className="text-muted-foreground">
              {' '}/ {formatCurrency(budget.amount)}
            </span>
          </span>
          <span className={cn('text-xs font-medium tabular-nums', statusTextClass(budget.status))}>
            {pctDisplay}%
          </span>
        </div>

        <BudgetProgressBar percentage={budget.percentage} status={budget.status} />

        <div className="flex items-center justify-between pt-1">
          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', badge.className)}>
            {badge.label}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {budget.remaining >= 0
              ? `${formatCurrency(budget.remaining)} left`
              : `${formatCurrency(Math.abs(budget.remaining))} over`}
          </span>
        </div>
      </div>
    </div>
  );
};