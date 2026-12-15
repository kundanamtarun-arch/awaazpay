import React from 'react';
import { Customer } from '../../types';

interface CustomerCardProps {
  customer: Customer;
  selected?: boolean;
  onSelect: (customer: Customer) => void;
  onQuickCredit: (customer: Customer) => void;
  onQuickRepay: (customer: Customer) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  selected = false,
  onSelect,
  onQuickCredit,
  onQuickRepay,
}) => {
  const initial = customer.name.trim().charAt(0).toUpperCase() || 'C';
  const hasDue = customer.outstandingBalance > 0;

  return (
    <div
      onClick={() => onSelect(customer)}
      className={`py-4 px-3 sm:px-4 transition cursor-pointer ${
        selected ? 'bg-white border-l-4 border-l-forest' : 'hover:bg-white/70'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
            hasDue ? 'bg-lime-soft text-forest' : 'bg-emerald-light text-emerald-dark'
          }`}
        >
          {initial}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-bold text-sm text-charcoal truncate">{customer.name}</h3>
            <span
              className={`text-base font-extrabold tabular-nums shrink-0 ${
                hasDue ? 'text-charcoal' : 'text-semantic-success'
              }`}
            >
              ₹{customer.outstandingBalance.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 mt-0.5 text-xs text-charcoal-muted">
            <span className="truncate">
              Repaid ₹{customer.amountRepaid.toLocaleString('en-IN')} · {customer.lastTransactionDate}
            </span>
            <span
              className={`font-semibold shrink-0 text-[11px] ${
                hasDue ? 'text-semantic-warning' : 'text-semantic-success'
              }`}
            >
              {hasDue ? (customer.amountRepaid > 0 ? 'Partial' : 'Pending') : 'Settled'}
            </span>
          </div>
        </div>
      </div>

      <div
        className="flex gap-2 mt-3 pl-[52px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onQuickCredit(customer)}
          className="px-3 py-1.5 rounded-lg bg-ivory border border-borderline hover:bg-ivory-muted text-charcoal text-xs font-semibold min-h-[38px] transition"
        >
          + Add Credit
        </button>
        <button
          type="button"
          onClick={() => onQuickRepay(customer)}
          className="px-3 py-1.5 rounded-lg bg-forest hover:bg-forest-dark text-white text-xs font-bold min-h-[38px] transition"
        >
          Record Repayment
        </button>
      </div>
    </div>
  );
};
