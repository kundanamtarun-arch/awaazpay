import React from 'react';
import { CheckCircle2, Clock, Edit2, Paperclip, Trash2, X } from 'lucide-react';
import { Transaction } from '../../types';

interface TransactionCardProps {
  transaction: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  onClose,
  onEdit,
  onDelete,
}) => {
  if (!transaction) return null;

  const isIncome = transaction.type === 'income' || transaction.type === 'repayment';
  const isExpense = transaction.type === 'expense';
  const amountColor = isIncome
    ? 'text-semantic-success'
    : isExpense
      ? 'text-semantic-error'
      : 'text-charcoal';

  const sourceLabel: Record<Transaction['source'], string> = {
    voice: 'Awaaz Voice',
    manual: 'Manual Entry',
    scanner: 'Receipt Scanner',
    credit_book: 'Digital Bahi Khata',
    demo: 'Guided Demo',
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Transaction details"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl border border-borderline shadow-elevated p-5 sm:p-6 space-y-5 animate-fade-in safe-pb max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-borderline">
          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
            Ledger Entry
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-ivory text-charcoal-muted tap-target flex items-center justify-center"
            aria-label="Close details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <div className={`text-3xl font-extrabold tracking-tight tabular-nums ${amountColor}`}>
            {isIncome ? '+' : isExpense ? '-' : ''}₹{transaction.amount.toLocaleString('en-IN')}
          </div>
          <div className="text-base font-semibold text-charcoal">{transaction.description}</div>
          <div className="text-xs text-charcoal-muted capitalize">
            {transaction.type} · {transaction.category}
          </div>
        </div>

        <dl className="divide-y divide-borderline border-y border-borderline text-sm">
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-charcoal-muted text-xs">Transaction ID</dt>
            <dd className="font-mono text-xs font-semibold text-charcoal text-right break-all">
              {transaction.id}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-charcoal-muted text-xs">Date</dt>
            <dd className="font-semibold text-xs text-charcoal">{transaction.date}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-charcoal-muted text-xs">Source</dt>
            <dd className="font-semibold text-xs text-charcoal">{sourceLabel[transaction.source]}</dd>
          </div>
          {transaction.customerName && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-charcoal-muted text-xs">Customer</dt>
              <dd className="font-semibold text-xs text-charcoal">{transaction.customerName}</dd>
            </div>
          )}
          <div className="py-2.5 flex justify-between gap-4 items-center">
            <dt className="text-charcoal-muted text-xs">Sync Status</dt>
            <dd>
              {transaction.syncStatus === 'synced' ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-semantic-success">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified on device
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-semantic-warning">
                  <Clock className="w-3.5 h-3.5" /> Waiting to sync
                </span>
              )}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4 items-center">
            <dt className="text-charcoal-muted text-xs">Receipt</dt>
            <dd className="text-xs font-semibold text-charcoal inline-flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5 text-charcoal-muted" />
              {transaction.receiptAttachment
                ? transaction.receiptAttachment
                : transaction.source === 'scanner'
                  ? 'Scanned bill'
                  : 'None'}
            </dd>
          </div>
        </dl>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(transaction);
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 min-h-[46px] transition"
          >
            <Edit2 className="w-4 h-4" /> Edit
          </button>
          <button
            type="button"
            onClick={() => {
              onDelete(transaction.id);
              onClose();
            }}
            className="py-3 px-4 rounded-xl border border-red-200 bg-semantic-errorBg hover:bg-red-100 text-semantic-error font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[46px] transition"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};
