import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  Cloud,
  CloudOff,
  Mic,
  PiggyBank,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLanguageConfig } from '../data/languages';
import { TransactionType } from '../types';
import {
  ExpenseBreakdownDonut,
  IncomeExpenseBarChart,
  MonthlyActivityChart,
  WeeklyTransactionGraph,
} from '../components/Charts';
import { TransactionModal } from '../components/TransactionModal';

export const DashboardPage: React.FC = () => {
  const {
    user,
    metrics,
    transactions,
    navigate,
    isOnline,
    pendingSyncCount,
    syncNow,
    isSyncing,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('income');

  const lang = getLanguageConfig(user.language);
  const recentTx = transactions.slice(0, 6);

  const openQuickModal = (type: TransactionType) => {
    setModalType(type);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Connectivity Banner */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald">
            {user.businessName} · {user.location}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
            {lang.ui.dashboardGreeting}, {user.name}!
          </h1>
          <p className="text-sm text-charcoal-muted mt-1">
            All figures update automatically from your offline-first device ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isOnline ? (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-turmeric-light border border-turmeric text-xs font-bold text-charcoal">
              <CloudOff className="w-4 h-4 text-turmeric-dark" />
              <span>
                Offline — Saved on Device ({pendingSyncCount} pending sync)
              </span>
            </div>
          ) : pendingSyncCount > 0 ? (
            <button
              type="button"
              onClick={syncNow}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync Pending ({pendingSyncCount} waiting) — Tap to Sync</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-light border border-emerald/30 text-xs font-bold text-forest">
              <Cloud className="w-4 h-4 text-emerald" />
              <span>Online — Synced</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('voice')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-sm shadow-sm transition"
          >
            <Mic className="w-4 h-4 text-turmeric" />
            Speak a Transaction
          </button>
        </div>
      </div>

      {/* A. Financial Overview Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4" aria-label="Financial overview">
        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-muted">{lang.ui.todayIncome}</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-light flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-emerald-dark" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-forest mt-2">
            ₹{metrics.todayIncome.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-medium text-charcoal-muted mt-1">Cash &amp; UPI sales</div>
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-muted">{lang.ui.todayExpense}</span>
            <span className="w-8 h-8 rounded-xl bg-turmeric-light flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4 text-turmeric-dark" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-charcoal mt-2">
            ₹{metrics.todayExpenses.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-medium text-charcoal-muted mt-1">Stock &amp; daily costs</div>
        </div>

        <div className="bg-forest text-white rounded-3xl p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white/80">{lang.ui.todayProfit}</span>
            <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-turmeric" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold mt-2">
            {metrics.todayProfit >= 0 ? '' : '-'}₹
            {Math.abs(metrics.todayProfit).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-white/80 mt-1">Income minus expenses</div>
        </div>

        <button
          type="button"
          onClick={() => navigate('credit-book')}
          className="bg-white rounded-3xl border border-borderline hover:border-forest p-4 sm:p-5 shadow-card text-left transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-muted">{lang.ui.customerCredit}</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-amber-700" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-2">
            ₹{metrics.totalOutstandingCredit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-medium text-forest mt-1">Open Bahi Khata →</div>
        </button>

        <div className="col-span-2 lg:col-span-1 bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-charcoal-muted">{lang.ui.totalSavings}</span>
            <span className="w-8 h-8 rounded-xl bg-forest-soft flex items-center justify-center">
              <PiggyBank className="w-4 h-4 text-forest" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-emerald-dark mt-2">
            ₹{metrics.totalSavings.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-medium text-charcoal-muted mt-1">Shop &amp; SHG reserves</div>
        </div>
      </section>

      {/* C. Quick Actions */}
      <section className="bg-white rounded-3xl border border-borderline p-5 shadow-card">
        <h2 className="text-base font-extrabold text-charcoal mb-3.5">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('voice')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-forest text-white hover:bg-forest-dark transition text-center"
          >
            <Mic className="w-6 h-6 text-turmeric" />
            <span className="text-xs font-bold">Speak Transaction</span>
          </button>

          <button
            type="button"
            onClick={() => openQuickModal('income')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-emerald-light text-forest hover:bg-emerald/20 transition text-center border border-emerald/20"
          >
            <Plus className="w-6 h-6 text-emerald-dark" />
            <span className="text-xs font-bold">Add Income</span>
          </button>

          <button
            type="button"
            onClick={() => openQuickModal('expense')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-turmeric-light text-charcoal hover:bg-turmeric/35 transition text-center border border-turmeric/40"
          >
            <ArrowDownRight className="w-6 h-6 text-turmeric-dark" />
            <span className="text-xs font-bold">Add Expense</span>
          </button>

          <button
            type="button"
            onClick={() => openQuickModal('credit')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-cream hover:bg-cream-muted text-charcoal transition text-center border border-borderline"
          >
            <BookOpen className="w-6 h-6 text-forest" />
            <span className="text-xs font-bold">Add Credit</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('scanner')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-cream hover:bg-cream-muted text-charcoal transition text-center border border-borderline"
          >
            <Camera className="w-6 h-6 text-forest" />
            <span className="text-xs font-bold">Scan Receipt</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('trust-circle')}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-forest-soft hover:bg-emerald-light text-forest transition text-center border border-emerald/25"
          >
            <Users className="w-6 h-6 text-forest" />
            <span className="text-xs font-bold">Trust Circle</span>
          </button>
        </div>
      </section>

      {/* B. Visual Analytics */}
      <section className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-extrabold text-charcoal">
                Income vs Expenses (Last 7 Days)
              </h2>
              <p className="text-xs text-charcoal-muted">Tap or hover bars to inspect daily totals</p>
            </div>
          </div>
          <IncomeExpenseBarChart transactions={transactions} />
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
          <div className="mb-2">
            <h2 className="text-base font-extrabold text-charcoal">Weekly Transaction Graph</h2>
            <p className="text-xs text-charcoal-muted">Daily sales momentum across the week</p>
          </div>
          <WeeklyTransactionGraph transactions={transactions} />
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-charcoal">Monthly Financial Activity</h2>
            <p className="text-xs text-charcoal-muted">Weekly comparison of inflows vs outflows</p>
          </div>
          <MonthlyActivityChart transactions={transactions} />
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-charcoal">Expense Category Breakdown</h2>
            <p className="text-xs text-charcoal-muted">Where your business money goes</p>
          </div>
          <ExpenseBreakdownDonut transactions={transactions} />
        </div>
      </section>

      {/* D. Recent Transactions */}
      <section className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-extrabold text-charcoal">Recent Transactions</h2>
            <p className="text-xs text-charcoal-muted">
              Latest entries with device sync verification
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('transactions')}
            className="text-xs font-extrabold text-forest hover:underline"
          >
            View All ({transactions.length}) →
          </button>
        </div>

        <div className="divide-y divide-borderline">
          {recentTx.map((tx) => {
            const isPositive = tx.type === 'income' || tx.type === 'repayment';
            return (
              <div
                key={tx.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-charcoal truncate">
                      {tx.description}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-cream-muted text-charcoal-muted text-[11px] font-semibold">
                      {tx.category}
                    </span>
                    {tx.syncStatus !== 'synced' ? (
                      <span className="px-2 py-0.5 rounded-full bg-turmeric-light text-charcoal text-[11px] font-bold">
                        Saved Offline
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-light text-forest text-[11px] font-semibold">
                        Synced
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-charcoal-muted mt-0.5">
                    {tx.date} · Status:{' '}
                    <span className="capitalize font-semibold">{tx.paymentStatus}</span>
                    {tx.customerName ? ` · Customer: ${tx.customerName}` : ''}
                  </div>
                </div>

                <div
                  className={`text-base font-extrabold shrink-0 ${
                    tx.type === 'expense'
                      ? 'text-red-700'
                      : isPositive
                        ? 'text-emerald-dark'
                        : 'text-amber-700'
                  }`}
                >
                  {tx.type === 'expense' ? '-' : tx.type === 'income' || tx.type === 'repayment' ? '+' : ''}
                  ₹{tx.amount.toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
      />
    </div>
  );
};
