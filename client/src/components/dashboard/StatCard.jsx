// client/src/components/dashboard/StatCard.jsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const toneStyles = {
  default: 'text-foreground',
  income: 'text-emerald-600 dark:text-emerald-400',
  expense: 'text-rose-600 dark:text-rose-400',
  balance: 'text-blue-600 dark:text-blue-400',
};

export const StatCard = ({ title, value, subtitle, icon: Icon, tone = 'default' }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
    </CardHeader>
    <CardContent>
      <div className={cn('text-2xl font-bold tabular-nums', toneStyles[tone])}>{value}</div>
      {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
    </CardContent>
  </Card>
);