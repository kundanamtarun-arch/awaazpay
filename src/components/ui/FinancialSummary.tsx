import React from 'react';
import { Mic } from 'lucide-react';

interface FinancialSummaryProps {
  todayIncome: number;
  todayExpenses: number;
  todayProfit: number;
  incomeLabel: string;
  expenseLabel: string;
  profitLabel: string;
  onSpeakClick: () => void;
}

export const FinancialSummary: React.FC<FinancialSummaryProps> = ({
  todayIncome,
  todayExpenses,
  todayProfit,
  incomeLabel,
  expenseLabel,
  profitLabel,
  onSpeakClick,
}) => {
  const isPositive = todayProfit >= 0;

  return (
    <section
      aria-label="Today's financial summary"
      className="bg-forest text-white rounded-xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-lime">
            {profitLabel}
          </div>
          <div className="mt-1.5 text-[34px] sm:text-[40px] font-bold tracking-[-0.03em] leading-none tabular-nums">
            {isPositive ? '' : '-'}₹{Math.abs(todayProfit).toLocaleString('en-IN')}
          </div>
        </div>

        <button
          type="button"
          onClick={onSpeakClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-lime hover:bg-lime-soft text-forest font-bold text-xs min-h-[42px] shrink-0 transition active:scale-95"
        >
          <Mic className="w-4 h-4" />
          <span>Speak</span>
        </button>
      </div>

      <div className="grid grid-cols-2 mt-5 pt-4 border-t border-white/15">
        <div className="pr-4 border-r border-white/15">
          <div className="text-[11px] text-white/70">{incomeLabel}</div>
          <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5 text-lime">
            +₹{todayIncome.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="pl-4">
          <div className="text-[11px] text-white/70">{expenseLabel}</div>
          <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5 text-white">
            -₹{todayExpenses.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </section>
  );
};
