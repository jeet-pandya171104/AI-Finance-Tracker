// client/src/pages/Dashboard.jsx
import { useMemo, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth.js';
import { useSummary } from '@/hooks/useSummary.js';
import { useTransactions } from '@/hooks/useTransactions.js';
import { useBudgets } from '@/hooks/useBudgets.js';
import { StatCard } from '@/components/dashboard/StatCard.jsx';
import { ExpensePieChart } from '@/components/dashboard/ExpensePieChart.jsx';
import { CashFlowChart } from '@/components/dashboard/CashFlowChart.jsx';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions.jsx';
import { BudgetAlerts } from '@/components/dashboard/BudgetAlerts.jsx';
import { SmartEntry } from '@/components/transactions/SmartEntry.jsx';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/formatters.js';

const RANGES = {
  thisMonth: 'This month',
  lastMonth: 'Last month',
  last90: 'Last 90 days',
};

const computeRange = (key) => {
  const now = new Date();
  switch (key) {
    case 'lastMonth': {
      const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      return { from: from.toISOString(), to: to.toISOString() };
    }
    case 'last90': {
      const from = new Date();
      from.setDate(from.getDate() - 90);
      return { from: from.toISOString(), to: now.toISOString() };
    }
    case 'thisMonth':
    default: {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: from.toISOString(), to: now.toISOString() };
    }
  }
};

const Dashboard = () => {
  const { user } = useAuth();
  const [rangeKey, setRangeKey] = useState('thisMonth');

  const range = useMemo(() => computeRange(rangeKey), [rangeKey]);

  const {
    data: summary,
    loading: summaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useSummary(range);

  const {
    items: recent,
    loading: recentLoading,
    refetch: refetchRecent,
  } = useTransactions({ page: 1, limit: 8 });

  const {
    budgets,
    loading: budgetsLoading,
    refetch: refetchBudgets,
  } = useBudgets();

  const handleCreated = () => {
    refetchSummary();
    refetchRecent();
    refetchBudgets();
  };

  const totals = summary?.totals ?? { income: 0, expense: 0, balance: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] ?? 'there'}.
          </h1>
          <p className="text-muted-foreground">Here's how your money is doing.</p>
        </div>

        <div className="flex gap-1 rounded-md border p-1">
          {Object.entries(RANGES).map(([key, label]) => (
            <Button
              key={key}
              variant={rangeKey === key ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setRangeKey(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Error banner */}
      {summaryError && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Couldn't load your summary: {summaryError}
        </div>
      )}

      {/* Stat row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Net balance"
          value={formatCurrency(totals.balance, user?.currency)}
          subtitle="Income minus expenses"
          icon={Wallet}
          tone="balance"
        />
        <StatCard
          title="Total income"
          value={formatCurrency(totals.income, user?.currency)}
          subtitle="For the selected period"
          icon={TrendingUp}
          tone="income"
        />
        <StatCard
          title="Total expenses"
          value={formatCurrency(totals.expense, user?.currency)}
          subtitle="For the selected period"
          icon={TrendingDown}
          tone="expense"
        />
      </div>

      {/* Smart entry */}
      <SmartEntry onCreated={handleCreated} />

      {/* Budget alerts — renders only when budgets exist */}
      <BudgetAlerts budgets={budgets} loading={budgetsLoading} />

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <ExpensePieChart
            data={summary?.expenseByCategory ?? []}
            loading={summaryLoading}
          />
        </div>
        <div className="lg:col-span-3">
          <CashFlowChart
            data={summary?.dailyCashFlow ?? []}
            loading={summaryLoading}
          />
        </div>
      </div>

      {/* Recent transactions */}
      <RecentTransactions items={recent} loading={recentLoading} />
    </div>
  );
};

export default Dashboard;