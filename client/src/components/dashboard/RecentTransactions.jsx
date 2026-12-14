// client/src/components/dashboard/RecentTransactions.jsx
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/formatters.js';

const TransactionRow = ({ tx }) => {
  const isIncome = tx.type === 'INCOME';
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            isIncome ? 'bg-emerald-500/10' : 'bg-rose-500/10'
          )}
        >
          {isIncome ? (
            <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <ArrowUpRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {tx.description || tx.merchant || 'Untitled'}
          </p>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatDate(tx.date)}</span>
            {tx.category && (
              <>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-1 truncate">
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
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {tx.source === 'AI' && (
          <Badge variant="secondary" className="hidden text-[10px] sm:inline-flex">
            AI
          </Badge>
        )}
        <span
          className={cn(
            'tabular-nums text-sm font-semibold',
            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          )}
        >
          {isIncome ? '+' : '−'}
          {formatCurrency(tx.amount)}
        </span>
      </div>
    </li>
  );
};

export const RecentTransactions = ({ items = [], loading = false }) => (
  <Card>
    <CardHeader>
      <CardTitle>Recent activity</CardTitle>
      <CardDescription>Your latest transactions</CardDescription>
    </CardHeader>
    <CardContent>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No transactions yet — try the Smart Entry box above.
        </p>
      ) : (
        <ul className="divide-y">
          {items.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
        </ul>
      )}
    </CardContent>
  </Card>
);