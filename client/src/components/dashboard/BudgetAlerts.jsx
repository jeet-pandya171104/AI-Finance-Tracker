// client/src/components/dashboard/BudgetAlerts.jsx
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BudgetProgressBar, statusTextClass } from '@/components/budgets/BudgetProgressBar.jsx';
import { getCategoryIcon } from '@/constants/categoryPresets.js';
import { formatCurrency } from '@/lib/formatters.js';
import { cn } from '@/lib/utils';

const Row = ({ budget }) => {
  const Icon = getCategoryIcon(budget.category.icon);
  const pct = Math.round(budget.percentage * 100);

  return (
    <li className="space-y-2 py-3">
      <div className="flex items-center gap-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: `${budget.category.color}20` }}
        >
          <Icon className="h-4 w-4" style={{ color: budget.category.color }} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="truncate text-sm font-medium">{budget.category.name}</p>
            <p className={cn('shrink-0 text-xs font-semibold tabular-nums', statusTextClass(budget.status))}>
              {pct}%
            </p>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)} · {budget.periodLabel.toLowerCase()}
          </p>
        </div>
      </div>

      <BudgetProgressBar percentage={budget.percentage} status={budget.status} />
    </li>
  );
};

export const BudgetAlerts = ({ budgets = [], loading = false, max = 3 }) => {
  // Only surface budgets that are warning or exceeded.
  const alerts = budgets
    .filter((b) => b.status === 'warning' || b.status === 'exceeded')
    .slice(0, max);

  if (loading) return null;
  if (alerts.length === 0 && budgets.length === 0) return null;

  // If we have budgets but none are in alert state, show a small "all clear" card.
  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <CardTitle className="text-base">Budgets on track</CardTitle>
          </div>
          <CardDescription>All your budgets are within their limits.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="ghost" size="sm" asChild className="-ml-2">
            <Link to="/budgets">
              View budgets
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const exceededCount = alerts.filter((b) => b.status === 'exceeded').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          <CardTitle className="text-base">
            {exceededCount > 0
              ? `${exceededCount} budget${exceededCount === 1 ? '' : 's'} over limit`
              : 'Budgets close to their limit'}
          </CardTitle>
        </div>
        <CardDescription>
          {alerts.length} of {budgets.length} budget{budgets.length === 1 ? '' : 's'} need attention.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {alerts.map((b) => (
            <Row key={b.id} budget={b} />
          ))}
        </ul>
        <Button variant="ghost" size="sm" asChild className="-ml-2 mt-3">
          <Link to="/budgets">
            Manage budgets
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};