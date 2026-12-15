import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Clock,
  PiggyBank,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Transaction } from '../../types';

interface TransactionItemProps {
  transaction: Transaction;
  onClick?: (tx: Transaction) => void;
  showSyncBadge?: boolean;
}

function getCategoryIcon(tx: Transaction) {
  if (tx.type === 'savings') return PiggyBank;
  if (tx.type === 'credit' || tx.type === 'repayment') return BookOpen;
  if (tx.category === 'Transport') return Truck;
  if (tx.category === 'Stock Purchase' || tx.category === 'Packaging') return ShoppingBag;
  return tx.type === 'income' ? ArrowDownLeft : ArrowUpRight;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onClick,
  showSyncBadge = true,
}) => {
  const Icon = getCategoryIcon(transaction);
  const isIncome = transaction.type === 'income' || transaction.type === 'repayment';
  const isExpense = transaction.type === 'expense';

  const amountColor = isIncome
    ? 'text-semantic-success'
    : isExpense
      ? 'text-semantic-error'
      : 'text-charcoal';

  const prefix = isIncome ? '+' : isExpense ? '-' : '';

  const formattedTime = (() => {
    try {
      const d = new Date(transaction.createdAt);
      if (isNaN(d.getTime())) return transaction.date;
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return transaction.date;
    }
  })();

  return (
    <button
      type="button"
      onClick={() => onClick?.(transaction)}
      className="w-full text-left py-3.5 px-1 flex items-center gap-3 hover:bg-ivory-muted/40 active:bg-ivory-muted/60 transition min-h-[56px]"
    >
      <div className="w-9 h-9 rounded-lg bg-white border border-borderline flex items-center justify-center shrink-0 text-forest">
        <Icon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold text-charcoal truncate">
            {transaction.description}
          </span>
          {showSyncBadge && transaction.syncStatus !== 'synced' && (
            <span
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-semantic-warningBg text-semantic-warning text-[10px] font-semibold shrink-0"
              title="Saved on device"
            >
              <Clock className="w-2.5 h-2.5" />
              Local
            </span>
          )}
        </div>
        <div className="text-xs text-charcoal-muted flex items-center gap-1.5 mt-0.5 truncate">
          <span>{transaction.category}</span>
          <span>·</span>
          <span>{formattedTime}</span>
          {transaction.customerName && (
            <>
              <span>·</span>
              <span className="font-medium text-charcoal">{transaction.customerName}</span>
            </>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <div className={`text-sm font-bold tabular-nums ${amountColor}`}>
          {prefix}₹{transaction.amount.toLocaleString('en-IN')}
        </div>
        <div className="text-[10px] text-charcoal-muted capitalize">{transaction.type}</div>
      </div>
    </button>
  );
};
