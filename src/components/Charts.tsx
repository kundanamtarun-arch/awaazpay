import React, { useState } from 'react';
import { Transaction } from '../types';
import { formatLocalDate } from '../data/seedData';

interface BarDataPoint {
  label: string;
  income: number;
  expense: number;
}

export function buildLast7DaysSeries(transactions: Transaction[]): BarDataPoint[] {
  const days: BarDataPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = formatLocalDate(i);
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label =
      i === 0 ? 'Today' : i === 1 ? 'Yest' : d.toLocaleDateString('en-IN', { weekday: 'short' });

    const income = transactions
      .filter((t) => t.date === date && t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = transactions
      .filter((t) => t.date === date && t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    days.push({ label, income, expense });
  }
  return days;
}

export const IncomeExpenseBarChart: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const data = buildLast7DaysSeries(transactions);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(500, ...data.flatMap((d) => [d.income, d.expense]));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-forest">
            <span className="w-3 h-3 rounded bg-forest inline-block" /> Income
          </span>
          <span className="inline-flex items-center gap-1.5 text-charcoal-muted">
            <span className="w-3 h-3 rounded bg-turmeric inline-block" /> Expenses
          </span>
        </div>
        {hoveredIdx !== null && (
          <div className="text-xs font-semibold text-forest bg-forest-soft px-2.5 py-1 rounded-full">
            {data[hoveredIdx].label}: +₹{data[hoveredIdx].income.toLocaleString('en-IN')} / -₹
            {data[hoveredIdx].expense.toLocaleString('en-IN')}
          </div>
        )}
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
        {data.map((d, idx) => {
          const incomeH = Math.max(4, Math.round((d.income / maxVal) * 130));
          const expenseH = Math.max(4, Math.round((d.expense / maxVal) * 130));
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(idx === hoveredIdx ? null : idx)}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div className="flex items-end gap-1 h-[134px]">
                <div
                  className="w-3 sm:w-4 rounded-t-md bg-forest group-hover:bg-emerald transition-all"
                  style={{ height: `${d.income === 0 ? 4 : incomeH}px` }}
                  title={`Income: ₹${d.income}`}
                />
                <div
                  className="w-3 sm:w-4 rounded-t-md bg-turmeric group-hover:bg-turmeric-dark transition-all"
                  style={{ height: `${d.expense === 0 ? 4 : expenseH}px` }}
                  title={`Expense: ₹${d.expense}`}
                />
              </div>
              <span className="text-[11px] font-medium text-charcoal-muted">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const WeeklyTransactionGraph: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const data = buildLast7DaysSeries(transactions).map((d) => ({
    ...d,
    net: d.income - d.expense,
  }));

  const width = 360;
  const height = 140;
  const padX = 24;
  const padY = 20;
  const maxAbs = Math.max(500, ...data.map((d) => Math.max(d.income, Math.abs(d.net))));

  const points = data.map((d, idx) => {
    const x = padX + (idx * (width - padX * 2)) / Math.max(1, data.length - 1);
    const ratio = Math.max(0, d.income) / maxAbs;
    const y = height - padY - ratio * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${points[0].x},${height - padY} L ${points
    .map((p) => `${p.x},${p.y}`)
    .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="awaazTrendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#20A46B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#20A46B" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#E2E7DC"
          strokeWidth="1.5"
        />
        <path d={areaPath} fill="url(#awaazTrendGrad)" />
        <polyline
          fill="none"
          stroke="#145C42"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#145C42" strokeWidth="2.5" />
            <text
              x={p.x}
              y={height + 6}
              textAnchor="middle"
              fontSize="10"
              fill="#5A675E"
              fontWeight="600"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ExpenseBreakdownDonut: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const expenseTx = transactions.filter((t) => t.type === 'expense');
  const totals: Record<string, number> = {};
  expenseTx.forEach((t) => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const totalAmount = entries.reduce((s, [, v]) => s + v, 0);
  const colors = ['#145C42', '#20A46B', '#F2C94C', '#6B8F71', '#A3B899'];

  let cumulative = 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#EEF1E8" strokeWidth="16" />
          {entries.map(([cat, amt], idx) => {
            const pct = totalAmount > 0 ? amt / totalAmount : 0;
            const dash = pct * circumference;
            const offset = -cumulative * circumference;
            cumulative += pct;
            return (
              <circle
                key={cat}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={colors[idx % colors.length]}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-charcoal-muted font-medium">Total</span>
          <span className="text-sm font-extrabold text-charcoal">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {entries.length === 0 ? (
          <p className="text-sm text-charcoal-muted">No expenses recorded yet.</p>
        ) : (
          entries.map(([cat, amt], idx) => {
            const pct = totalAmount > 0 ? Math.round((amt / totalAmount) * 100) : 0;
            return (
              <div key={cat} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: colors[idx % colors.length] }}
                  />
                  <span className="font-medium text-charcoal truncate">{cat}</span>
                </div>
                <div className="font-bold text-charcoal shrink-0">
                  ₹{amt.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-charcoal-muted">({pct}%)</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const MonthlyActivityChart: React.FC<{ transactions: Transaction[] }> = ({
  transactions,
}) => {
  const currentWeek = transactions
    .filter((t) => t.date >= formatLocalDate(6))
    .reduce(
      (acc, t) => {
        if (t.type === 'income') acc.income += t.amount;
        if (t.type === 'expense') acc.expense += t.amount;
        if (t.type === 'savings') acc.savings += t.amount;
        return acc;
      },
      { income: 0, expense: 0, savings: 0 }
    );

  const prevWeek = transactions
    .filter((t) => t.date < formatLocalDate(6) && t.date >= formatLocalDate(13))
    .reduce(
      (acc, t) => {
        if (t.type === 'income') acc.income += t.amount;
        if (t.type === 'expense') acc.expense += t.amount;
        if (t.type === 'savings') acc.savings += t.amount;
        return acc;
      },
      { income: 0, expense: 0, savings: 0 }
    );

  const buckets = [
    { label: 'Week 1 (Base)', income: 3800, expense: 1450, savings: 1500 },
    { label: 'Week 2 (Base)', income: 4100, expense: 1520, savings: 1500 },
    { label: 'Last Week', ...prevWeek },
    { label: 'This Week', ...currentWeek },
  ];
  const max = Math.max(1000, ...buckets.map((b) => Math.max(b.income, b.expense)));

  return (
    <div className="space-y-3">
      {buckets.map((b) => (
        <div key={b.label} className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-charcoal">{b.label}</span>
            <span className="text-forest">
              In: ₹{b.income.toLocaleString('en-IN')} · Out: ₹{b.expense.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="h-3 bg-cream-muted rounded-full overflow-hidden flex gap-0.5">
            <div
              className="bg-emerald h-full rounded-l-full transition-all"
              style={{ width: `${Math.min(100, (b.income / max) * 100)}%` }}
            />
            <div
              className="bg-turmeric h-full rounded-r-full transition-all"
              style={{ width: `${Math.min(100, (b.expense / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
