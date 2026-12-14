import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PaymentStatus, Transaction, TransactionType } from '../types';
import { formatLocalDate } from '../data/seedData';
import { useApp } from '../context/AppContext';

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
      setCustomerName(initialType === 'credit' || initialType === 'repayment' ? customers[0]?.name || '' : '');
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
            ? `Customer credit to ${customerName || 'Customer'}`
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white rounded-3xl border border-borderline shadow-soft max-w-md w-full p-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-charcoal">
            {editingTransaction ? 'Edit Transaction' : 'Record Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-cream-muted text-charcoal-muted"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-2">
              Transaction Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['income', 'expense', 'credit', 'repayment', 'savings'] as TransactionType[]).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition ${
                      type === t
                        ? 'bg-forest text-white border-forest'
                        : 'bg-cream text-charcoal border-borderline hover:bg-cream-muted'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
              Amount (₹)
            </label>
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 500"
              className="w-full px-4 py-3 rounded-xl border border-borderline text-lg font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-emerald"
            />
          </div>

          {(type === 'credit' || type === 'repayment') && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                Customer Name
              </label>
              <input
                type="text"
                list="awaaz-customers-list"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ramesh"
                className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald"
              />
              <datalist id="awaaz-customers-list">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald"
              >
                {CATEGORIES_BY_TYPE[type].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-borderline text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Fresh tomato sales / Wholesale mandi"
              className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm focus:outline-none focus:ring-2 focus:ring-emerald"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-borderline font-bold text-sm text-charcoal hover:bg-cream-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm shadow-sm"
            >
              {editingTransaction ? 'Save Changes' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
