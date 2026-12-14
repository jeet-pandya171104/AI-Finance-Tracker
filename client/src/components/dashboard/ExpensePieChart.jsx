// client/src/components/dashboard/ExpensePieChart.jsx
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PIE_FALLBACK_PALETTE } from '@/constants/index.js';
import { formatCurrency } from '@/lib/formatters.js';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-popover-foreground">{item.name}</p>
      <p className="tabular-nums text-muted-foreground">{formatCurrency(item.total)}</p>
    </div>
  );
};

const renderLegend = (props) => {
  const { payload } = props;
  const total = payload.reduce((sum, entry) => sum + (entry.payload?.total ?? 0), 0);
  return (
    <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
      {payload.map((entry) => {
        const pct = total > 0 ? ((entry.payload.total / total) * 100).toFixed(1) : '0.0';
        return (
          <li key={entry.value} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 truncate">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="truncate text-muted-foreground">{entry.value}</span>
            </span>
            <span className="tabular-nums font-medium">{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
};

export const ExpensePieChart = ({ data = [], loading = false }) => {
  const hasData = data.length > 0 && data.some((d) => d.total > 0);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Expense breakdown</CardTitle>
        <CardDescription>Where your money went this period</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {loading ? (
          <div className="flex h-[280px] items-center justify-center">
            <Skeleton className="h-48 w-48 rounded-full" />
          </div>
        ) : !hasData ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No expenses in this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data}
                dataKey="total"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.categoryId ?? `slice-${index}`}
                    fill={entry.color || PIE_FALLBACK_PALETTE[index % PIE_FALLBACK_PALETTE.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={renderLegend} verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};