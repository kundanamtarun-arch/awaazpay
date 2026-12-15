import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PaymentStatus, Transaction, TransactionType } from '../types';
import { formatLocalDate } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { AmountInput, FormField } from './ui/FormField';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
}

const CATEGORIES_BY_TYPE: Record<TransactionType, string[]> = {
  income: ['Sales', 'Wholesale Order', 'Commission', 'Other Income'],
  expense: ['Stock Purchase', 'Transport', 'Packaging', 'Rent & Utilities', 'General Expense'],
  credit: ['Customer Credit'],
  repayment: ['Credit Repayment'],
  savings: ['Savings', 'Trust Circle Contribution'],
};

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  initialType = 'income',
  editingTransaction,
}) => {
  const { addTransaction, updateTransaction, customers } = useApp();

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES_BY_TYPE[initialType][0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(formatLocalDate(0));
  const [customerName, setCustomerName] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('paid');

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategory(editingTransaction.category);
      setDescription(editingTransaction.description);
      setDate(editingTransaction.date);
      setCustomerName(editingTransaction.customerName || '');
      setPaymentStatus(editingTransaction.paymentStatus);
    } else {
      setType(initialType);
      setAmount('');
      setCategory(CATEGORIES_BY_TYPE[initialType][0]);
      setDescription('');
      setDate(formatLocalDate(0));
      setCustomerName(
        initialType === 'credit' || initialType === 'repayment' ? customers[0]?.name || '' : ''
      );
      setPaymentStatus(initialType === 'credit' ? 'credit' : 'paid');
    }
  }, [editingTransaction, initialType, isOpen, customers]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setCategory(CATEGORIES_BY_TYPE[nextType][0]);
    setPaymentStatus(nextType === 'credit' ? 'credit' : 'paid');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.round(Number(amount));
    if (!numericAmount || numericAmount <= 0) return;

    const cleanDesc =
      description.trim() ||
      (type === 'income'
        ? 'Vegetable sales'
        : type === 'expense'
          ? `${category} expense`
          : type === 'credit'
            ? `Goods on credit to ${customerName || 'Customer'}`
            : type === 'repayment'
              ? `Repayment from ${customerName || 'Customer'}`
              : 'Monthly savings deposit');

    if (editingTransaction) {
      await updateTransaction(editingTransaction.id, {
        type,
        amount: numericAmount,
        category,
        description: cleanDesc,
        date,
        customerName: customerName.trim() || undefined,
        paymentStatus,
      });
    } else {
      await addTransaction({
        type,
        amount: numericAmount,
        category,
        description: cleanDesc,
        date,
        customerName:
          type === 'credit' || type === 'repayment' ? customerName.trim() || 'Ramesh' : undefined,
        paymentStatus,
        source: 'manual',
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-charcoal/45 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-t-2xl sm:rounded-xl border border-borderline shadow-elevated max-w-md w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto safe-pb animate-fade-in">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-borderline">
          <h2 className="text-base font-bold text-charcoal">
            {editingTransaction ? 'Edit Ledger Entry' : 'New Ledger Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-ivory text-charcoal-muted tap-target flex items-center justify-center"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Type">
            <div className="grid grid-cols-3 gap-1.5">
              {(['income', 'expense', 'credit', 'repayment', 'savings'] as TransactionType[]).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className={`py-2 px-2.5 rounded-lg text-xs font-semibold capitalize border transition min-h-[40px] ${
                      type === t
                        ? 'bg-forest text-white border-forest'
                        : 'bg-ivory text-charcoal border-borderline hover:bg-ivory-muted'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </FormField>

          <FormField label="Amount" htmlFor="tx-amount" required>
            <AmountInput
              id="tx-amount"
              value={amount}
              onChange={setAmount}
              placeholder="500"
              autoFocus
            />
          </FormField>

          {(type === 'credit' || type === 'repayment') && (
            <FormField label="Customer Name" htmlFor="tx-customer" required>
              <input
                id="tx-customer"
                type="text"
                list="awaaz-customers-list"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ramesh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald min-h-[46px]"
              />
              <datalist id="awaaz-customers-list">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </FormField>
          )}

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category" htmlFor="tx-category">
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald min-h-[46px]"
              >
                {CATEGORIES_BY_TYPE[type].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Date" htmlFor="tx-date">
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald min-h-[46px]"
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="tx-desc">
            <input
              id="tx-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Fresh tomato sales"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm focus:outline-none focus:ring-2 focus:ring-emerald min-h-[46px]"
            />
          </FormField>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-borderline font-semibold text-sm text-charcoal hover:bg-ivory min-h-[46px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[46px]"
            >
              {editingTransaction ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
