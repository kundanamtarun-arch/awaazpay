import React, { useState } from 'react';
import { Transaction } from '../../types';
import { buildLast7DaysSeries } from '../Charts';

export const FinancialChart: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const data = buildLast7DaysSeries(transactions);
  const [selectedIdx, setSelectedIdx] = useState<number>(data.length - 1);
  const maxVal = Math.max(500, ...data.flatMap((d) => [d.income, d.expense]));
  const active = data[selectedIdx] || data[data.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-[11px] font-semibold text-charcoal-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-forest inline-block" /> Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-lime-dark inline-block" /> Expenses
          </span>
        </div>

        <div className="text-xs font-semibold text-charcoal tabular-nums">
          {active.label}:{' '}
          <span className="text-semantic-success">+₹{active.income.toLocaleString('en-IN')}</span>
          {' · '}
          <span className="text-semantic-error">-₹{active.expense.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Minimal hairline chart */}
      <div className="relative pt-2">
        <div
          className="absolute inset-x-0 top-2 bottom-6 flex flex-col justify-between pointer-events-none"
          aria-hidden="true"
        >
          <div className="border-b border-dashed border-borderline w-full" />
          <div className="border-b border-dashed border-borderline w-full" />
          <div className="border-b border-borderline w-full" />
        </div>

        <div className="relative grid grid-cols-7 gap-1 sm:gap-2 items-end h-32">
          {data.map((d, idx) => {
            const incomeH = d.income === 0 ? 3 : Math.max(6, Math.round((d.income / maxVal) * 98));
            const expenseH =
              d.expense === 0 ? 3 : Math.max(6, Math.round((d.expense / maxVal) * 98));
            const isSelected = idx === selectedIdx;

            return (
              <button
                key={d.label}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`flex flex-col items-center justify-end gap-1.5 h-full rounded-lg py-1 transition focus:outline-none ${
                  isSelected ? 'bg-ivory-muted/70' : ''
                }`}
              >
                <div className="flex items-end gap-0.5 h-[100px]">
                  <div
                    className="w-2.5 sm:w-3 rounded-t-sm bg-forest transition-all duration-200"
                    style={{ height: `${incomeH}px` }}
                  />
                  <div
                    className="w-2.5 sm:w-3 rounded-t-sm bg-lime-dark transition-all duration-200"
                    style={{ height: `${expenseH}px` }}
                  />
                </div>
                <span
                  className={`text-[10px] leading-none ${
                    isSelected ? 'font-bold text-forest' : 'font-medium text-charcoal-muted'
                  }`}
                >
                  {d.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
