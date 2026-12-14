import React, { useMemo, useState } from 'react';
import { Edit2, Filter, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Transaction, TransactionType } from '../types';
import { TransactionModal } from '../components/TransactionModal';

export const TransactionsPage: React.FC = () => {
  const { transactions, deleteTransaction } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      const matchesQuery =
        !q ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.customerName || '').toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [transactions, search, typeFilter]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, t) => {
        if (t.type === 'income') acc.income += t.amount;
        if (t.type === 'expense') acc.expense += t.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Transaction History</h1>
          <p className="text-sm text-charcoal-muted">
            Showing {filtered.length} records · In: ₹{totals.income.toLocaleString('en-IN')} · Out: ₹
            {totals.expense.toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-sm"
        >
          <Plus className="w-4 h-4 text-turmeric" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item, category, or customer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderline bg-cream text-sm focus:outline-none focus:ring-2 focus:ring-emerald"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          <Filter className="w-4 h-4 text-charcoal-muted shrink-0 mr-1" />
          {(['all', 'income', 'expense', 'credit', 'repayment', 'savings'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              className={`px-3 py-2 rounded-xl text-xs font-bold capitalize whitespace-nowrap border transition ${
                typeFilter === f
                  ? 'bg-forest text-white border-forest'
                  : 'bg-cream text-charcoal border-borderline hover:bg-cream-muted'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-3xl border border-borderline shadow-card divide-y divide-borderline overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-bold text-charcoal">No matching transactions found</p>
            <p className="text-sm text-charcoal-muted">
              Try clearing your filter or add a new voice or manual transaction.
            </p>
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-cream/50 transition"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                      tx.type === 'income'
                        ? 'bg-emerald-light text-forest'
                        : tx.type === 'expense'
                          ? 'bg-red-50 text-red-700'
                          : tx.type === 'savings'
                            ? 'bg-forest-soft text-forest'
                            : 'bg-turmeric-light text-charcoal'
                    }`}
                  >
                    {tx.type}
                  </span>
                  <span className="font-bold text-sm text-charcoal">{tx.description}</span>
                  {tx.syncStatus !== 'synced' ? (
                    <span className="px-2 py-0.5 rounded-full bg-turmeric-light border border-turmeric text-[11px] font-bold text-charcoal">
                      Saved Offline
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-cream-muted text-[11px] font-semibold text-charcoal-muted">
                      Synced
                    </span>
                  )}
                </div>
                <div className="text-xs text-charcoal-muted">
                  {tx.date} · {tx.category} · Source: {tx.source}
                  {tx.customerName ? ` · Customer: ${tx.customerName}` : ''}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <span
                  className={`text-lg font-extrabold ${
                    tx.type === 'expense'
                      ? 'text-red-700'
                      : tx.type === 'income' || tx.type === 'repayment'
                        ? 'text-emerald-dark'
                        : 'text-amber-700'
                  }`}
                >
                  {tx.type === 'expense' ? '-' : tx.type === 'income' || tx.type === 'repayment' ? '+' : ''}
                  ₹{tx.amount.toLocaleString('en-IN')}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTx(tx);
                      setModalOpen(true);
                    }}
                    className="p-2 rounded-xl hover:bg-cream-muted text-charcoal-muted hover:text-forest"
                    aria-label="Edit transaction"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTransaction(tx.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-charcoal-muted hover:text-red-700"
                    aria-label="Delete transaction"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        editingTransaction={editingTx}
      />
    </div>
  );
};
