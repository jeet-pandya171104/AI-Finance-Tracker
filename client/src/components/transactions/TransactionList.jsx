// client/src/components/transactions/TransactionList.jsx
import { ArrowDownLeft, ArrowUpRight, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/formatters.js';

const Row = ({ tx, onEdit, onDelete }) => {
  const isIncome = tx.type === 'INCOME';

  return (
    <li className="flex items-center gap-4 py-3">
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
          isIncome ? 'bg-emerald-500/10' : 'bg-rose-500/10'
        )}
      >
        {isIncome ? (
          <ArrowDownLeft className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <ArrowUpRight className="h-5 w-5 text-rose-600 dark:text-rose-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">
            {tx.description || tx.merchant || 'Untitled'}
          </p>
          {tx.source === 'AI' && (
            <Badge variant="secondary" className="h-5 text-[10px]">
              AI
            </Badge>
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{formatDate(tx.date)}</span>
          {tx.category && (
            <>
              <span aria-hidden>·</span>
              <span className="flex items-center gap-1">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tx.category.color }}
                />
                {tx.category.name}
              </span>
            </>
          )}
        </div>
      </div>

      <span
        className={cn(
          'shrink-0 tabular-nums text-sm font-semibold',
          isIncome
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-rose-600 dark:text-rose-400'
        )}
      >
        {isIncome ? '+' : '−'}
        {formatCurrency(tx.amount)}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onEdit(tx)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onDelete(tx)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
};

export const TransactionList = ({
  items = [],
  loading = false,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return (
      <Card>
        <CardContent className="space-y-3 pt-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No transactions match your filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-2">
        <ul className="divide-y">
          {items.map((tx) => (
            <Row key={tx.id} tx={tx} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};