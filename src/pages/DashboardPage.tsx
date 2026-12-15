import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  Mic,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLanguageConfig } from '../data/languages';
import { Transaction, TransactionType } from '../types';
import { FinancialSummary } from '../components/ui/FinancialSummary';
import { FinancialChart } from '../components/ui/FinancialChart';
import { TransactionItem } from '../components/ui/TransactionItem';
import { TransactionCard } from '../components/ui/TransactionCard';
import { EmptyState } from '../components/ui/EmptyState';
import { TransactionModal } from '../components/TransactionModal';

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC = () => {
  const {
    user,
    metrics,
    transactions,
    customers,
    trustCircle,
    navigate,
    deleteTransaction,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('income');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const lang = getLanguageConfig(user.language);
  const recentTx = transactions.slice(0, 4);
  const pendingCustomersCount = customers.filter((c) => c.outstandingBalance > 0).length;
  const trustPct = Math.min(100, Math.round((trustCircle.totalGroupSavings / 40000) * 100));

  const openQuickModal = (type: TransactionType) => {
    setEditingTx(null);
    setModalType(type);
    setModalOpen(true);
  };

  return (
    <div className="space-y-7">
      {/* GREETING — Pure editorial typography directly on ivory canvas */}
      <section className="flex items-end justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-charcoal">
            {getGreetingPrefix()}, {user.name}.
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Your business, at a glance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('insights')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline shrink-0 min-h-[36px]"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald" />
          Insights
        </button>
      </section>

      {/* BALANCE SECTION — Deep forest architectural summary */}
      <FinancialSummary
        todayIncome={metrics.todayIncome}
        todayExpenses={metrics.todayExpenses}
        todayProfit={metrics.todayProfit}
        incomeLabel={lang.ui.todayIncome}
        expenseLabel={lang.ui.todayExpense}
        profitLabel="Net Balance Today"
        onSpeakClick={() => navigate('voice')}
      />

      {/* QUICK ACTIONS — Single clean 4-column hairline strip (no 4 floating cards) */}
      <section aria-label="Quick actions">
        <div className="grid grid-cols-4 bg-white border border-borderline rounded-xl divide-x divide-borderline overflow-hidden">
          <button
            type="button"
            onClick={() => openQuickModal('income')}
            className="py-3.5 px-2 flex flex-col items-center justify-center gap-1.5 hover:bg-ivory transition min-h-[68px]"
          >
            <ArrowDownLeft className="w-4 h-4 text-semantic-success" />
            <span className="text-xs font-semibold text-charcoal">Income</span>
          </button>

          <button
            type="button"
            onClick={() => openQuickModal('expense')}
            className="py-3.5 px-2 flex flex-col items-center justify-center gap-1.5 hover:bg-ivory transition min-h-[68px]"
          >
            <ArrowUpRight className="w-4 h-4 text-semantic-error" />
            <span className="text-xs font-semibold text-charcoal">Expense</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('credit-book')}
            className="py-3.5 px-2 flex flex-col items-center justify-center gap-1.5 hover:bg-ivory transition min-h-[68px]"
          >
            <BookOpen className="w-4 h-4 text-forest" />
            <span className="text-xs font-semibold text-charcoal">Credit</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('scanner')}
            className="py-3.5 px-2 flex flex-col items-center justify-center gap-1.5 hover:bg-ivory transition min-h-[68px]"
          >
            <Camera className="w-4 h-4 text-forest" />
            <span className="text-xs font-semibold text-charcoal">Receipt</span>
          </button>
        </div>
      </section>

      {/* Compact Ledger Strip: Customer Credit & Savings */}
      <section className="grid grid-cols-2 border-y border-borderline py-4 divide-x divide-borderline">
        <button
          type="button"
          onClick={() => navigate('credit-book')}
          className="pr-4 text-left group"
        >
          <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-charcoal-muted">
            Customer Credit
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-charcoal tabular-nums mt-1 group-hover:text-forest">
            ₹{metrics.totalOutstandingCredit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-charcoal-muted mt-0.5">
            {pendingCustomersCount} pending · Open →
          </div>
        </button>

        <div className="pl-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-charcoal-muted">
            Total Savings
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-forest tabular-nums mt-1">
            ₹{metrics.totalSavings.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald font-semibold mt-0.5">
            Shop &amp; reserve fund
          </div>
        </div>
      </section>

      {/* WEEKLY PERFORMANCE + RECENT ACTIVITY (Editorial 2-col on desktop, stacked on mobile) */}
      <div className="grid lg:grid-cols-2 gap-8 min-w-0">
        <section className="space-y-3 min-w-0">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-charcoal-muted">
              Weekly Performance
            </h2>
            <span className="text-[11px] text-charcoal-muted">Last 7 days</span>
          </div>
          <div className="pt-1">
            <FinancialChart transactions={transactions} />
          </div>
        </section>

        {/* RECENT ACTIVITY — Simple ledger-style list */}
        <section className="space-y-2 min-w-0">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-charcoal-muted">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('transactions')}
              className="text-xs font-bold text-forest hover:underline min-h-[32px]"
            >
              View all →
            </button>
          </div>

          {recentTx.length === 0 ? (
            <EmptyState
              icon={Mic}
              title="No transactions yet"
              description="Tap Speak above and record your first sale or expense."
              actionLabel="Speak a Transaction"
              onAction={() => navigate('voice')}
            />
          ) : (
            <div className="divide-y divide-borderline border-t border-borderline">
              {recentTx.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  onClick={(t) => setSelectedTx(t)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* TRUST CIRCLE — Compact community savings summary band */}
      <section className="border-t border-borderline pt-5">
        <button
          type="button"
          onClick={() => navigate('trust-circle')}
          className="w-full text-left bg-white border border-borderline hover:border-forest rounded-xl p-4 sm:p-5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-emerald">
                Trust Circle · {trustCircle.members.length} Members
              </span>
              <span className="text-xs font-bold text-forest inline-flex items-center gap-1">
                Open <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-charcoal truncate">
                {trustCircle.groupName}
              </span>
              <span className="text-base font-extrabold text-forest tabular-nums shrink-0">
                ₹{trustCircle.totalGroupSavings.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-ivory-muted overflow-hidden">
              <div
                className="h-full bg-forest rounded-full"
                style={{ width: `${trustPct}%` }}
              />
            </div>
            <div className="text-[11px] text-charcoal-muted">
              ₹{trustCircle.monthlyContribution}/month · {trustCircle.activeLoansCount} active
              community loans
            </div>
          </div>
        </button>
      </section>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        initialType={modalType}
        editingTransaction={editingTx}
      />

      <TransactionCard
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onEdit={(tx) => {
          setEditingTx(tx);
          setModalOpen(true);
        }}
        onDelete={(id) => deleteTransaction(id)}
      />
    </div>
  );
};
