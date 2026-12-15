import React, { useMemo, useState } from 'react';
import { ListOrdered, Plus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Transaction, TransactionType } from '../types';
import { formatLocalDate } from '../data/seedData';
import { TransactionItem } from '../components/ui/TransactionItem';
import { TransactionCard } from '../components/ui/TransactionCard';
import { TransactionModal } from '../components/TransactionModal';
import { EmptyState } from '../components/ui/EmptyState';

type DateRangeFilter = 'all' | 'today' | '7days' | '30days';

export const TransactionsPage: React.FC = () => {
  const { transactions, deleteTransaction } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(t.category));
    return ['all', ...Array.from(set)];
  }, [transactions]);

  const today = formatLocalDate(0);
  const yesterday = formatLocalDate(1);
  const sevenDaysAgo = formatLocalDate(6);
  const thirtyDaysAgo = formatLocalDate(29);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (dateFilter === 'today' && t.date !== today) return false;
      if (dateFilter === '7days' && t.date < sevenDaysAgo) return false;
      if (dateFilter === '30days' && t.date < thirtyDaysAgo) return false;
      if (
        q &&
        !t.description.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !(t.customerName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    dateFilter,
    today,
    sevenDaysAgo,
    thirtyDaysAgo,
  ]);

  const grouped = useMemo(() => {
    const groups: { label: string; items: Transaction[] }[] = [
      { label: 'Today', items: [] },
      { label: 'Yesterday', items: [] },
      { label: 'Earlier dates', items: [] },
    ];
    filtered.forEach((t) => {
      if (t.date === today) groups[0].items.push(t);
      else if (t.date === yesterday) groups[1].items.push(t);
      else groups[2].items.push(t);
    });
    return groups.filter((g) => g.items.length > 0);
  }, [filtered, today, yesterday]);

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
      {/* Editorial Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
            Transaction Ledger
          </h1>
          <p className="text-xs text-charcoal-muted mt-1 tabular-nums">
            {filtered.length} entries ·{' '}
            <span className="text-semantic-success font-semibold">
              +₹{totals.income.toLocaleString('en-IN')}
            </span>{' '}
            ·{' '}
            <span className="text-semantic-error font-semibold">
              -₹{totals.expense.toLocaleString('en-IN')}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs min-h-[42px]"
        >
          <Plus className="w-4 h-4 text-lime" />
          Add
        </button>
      </div>

      {/* Compact Filter Bar directly on Ivory */}
      <div className="space-y-2.5 pb-2 border-b border-borderline">
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, category, or customer..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-borderline bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald min-h-[44px]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
          {(['all', 'income', 'expense', 'credit', 'repayment', 'savings'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap border transition min-h-[34px] ${
                typeFilter === t
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-charcoal border-borderline hover:bg-ivory-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
            aria-label="Filter by date"
            className="px-3 py-2 rounded-lg border border-borderline bg-white text-xs font-semibold text-charcoal min-h-[38px]"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-lg border border-borderline bg-white text-xs font-semibold text-charcoal min-h-[38px]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All categories' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chronological Ledger List — Clean Hairline Dividers */}
      {grouped.length === 0 ? (
        <EmptyState
          icon={ListOrdered}
          title="No matching entries"
          description="Clear filters or record a new transaction."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setTypeFilter('all');
            setCategoryFilter('all');
            setDateFilter('all');
          }}
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.label} className="space-y-1">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
                {group.label}
              </h2>
              <div className="divide-y divide-borderline border-t border-borderline">
                {group.items.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    onClick={(t) => setSelectedTx(t)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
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
