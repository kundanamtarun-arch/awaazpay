import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  MessageCircle,
  Phone,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import { CustomerCard } from '../components/ui/CustomerCard';
import { AmountInput, FormField } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/EmptyState';

export const CreditBookPage: React.FC = () => {
  const { customers, addCustomer, recordCustomerEntry, user, pushToast } = useApp();

  const [search, setSearch] = useState('');
  const [onlyOutstanding, setOnlyOutstanding] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const [entryModal, setEntryModal] = useState<{
    customer: Customer;
    type: 'credit' | 'repayment';
  } | null>(null);
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDesc, setEntryDesc] = useState('');

  const [reminderCustomer, setReminderCustomer] = useState<Customer | null>(null);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesSearch =
        !q || c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
      const matchesFilter = !onlyOutstanding || c.outstandingBalance > 0;
      return matchesSearch && matchesFilter;
    });
  }, [customers, search, onlyOutstanding]);

  const activeCustomer =
    customers.find((c) => c.id === selectedCustomerId) || filteredCustomers[0] || null;

  const totalOutstanding = customers.reduce((s, c) => s + c.outstandingBalance, 0);
  const totalRepaid = customers.reduce((s, c) => s + c.amountRepaid, 0);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = await addCustomer({
      name: newName,
      phone: newPhone,
      notes: newNotes,
    });
    setSelectedCustomerId(created.id);
    setNewName('');
    setNewPhone('');
    setNewNotes('');
    setShowAddCustomer(false);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryModal) return;
    const amt = Math.round(Number(entryAmount));
    if (!amt || amt <= 0) return;

    await recordCustomerEntry({
      customerId: entryModal.customer.id,
      type: entryModal.type,
      amount: amt,
      description:
        entryDesc.trim() ||
        (entryModal.type === 'credit'
          ? `Goods on credit to ${entryModal.customer.name}`
          : `Repayment from ${entryModal.customer.name}`),
    });

    setEntryAmount('');
    setEntryDesc('');
    setEntryModal(null);
  };

  const renderCustomerDetailContent = (customer: Customer) => (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-borderline">
        <div>
          <h2 className="text-lg font-extrabold text-charcoal">{customer.name}</h2>
          <div className="text-xs text-charcoal-muted flex items-center gap-1 mt-0.5">
            <Phone className="w-3 h-3" /> {customer.phone}
          </div>
          {customer.notes && (
            <p className="text-xs text-charcoal-muted mt-1">{customer.notes}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setReminderCustomer(customer)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderline hover:border-forest text-forest text-xs font-bold min-h-[38px] shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Remind
        </button>
      </div>

      <div className="grid grid-cols-3 border-y border-borderline py-3 divide-x divide-borderline text-center">
        <div>
          <div className="text-[10px] font-bold uppercase text-charcoal-muted">Credit</div>
          <div className="text-sm font-bold text-charcoal tabular-nums mt-0.5">
            ₹{customer.totalCredit.toLocaleString('en-IN')}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase text-charcoal-muted">Repaid</div>
          <div className="text-sm font-bold text-semantic-success tabular-nums mt-0.5">
            ₹{customer.amountRepaid.toLocaleString('en-IN')}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase text-charcoal-muted">Balance</div>
          <div className="text-sm font-extrabold text-semantic-warning tabular-nums mt-0.5">
            ₹{customer.outstandingBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setEntryModal({ customer, type: 'credit' })}
          className="py-2.5 px-3 rounded-lg border border-borderline hover:bg-ivory text-charcoal font-bold text-xs min-h-[42px]"
        >
          + Add Credit
        </button>
        <button
          type="button"
          onClick={() => setEntryModal({ customer, type: 'repayment' })}
          className="py-2.5 px-3 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs min-h-[42px]"
        >
          Record Repayment
        </button>
      </div>

      <div className="space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted pb-1">
          Repayment &amp; Credit History
        </div>
        <div className="divide-y divide-borderline border-t border-borderline max-h-[320px] overflow-y-auto">
          {customer.history.length === 0 ? (
            <p className="text-xs text-charcoal-muted py-5 text-center">
              No credit entries yet.
            </p>
          ) : (
            customer.history.map((item) => (
              <div key={item.id} className="py-3 flex items-start gap-2.5">
                <div className="mt-0.5 shrink-0">
                  {item.type === 'repayment' ? (
                    <ArrowDownLeft className="w-4 h-4 text-semantic-success" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-semantic-warning" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-charcoal truncate">
                      {item.description}
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums shrink-0 ${
                        item.type === 'repayment'
                          ? 'text-semantic-success'
                          : 'text-semantic-warning'
                      }`}
                    >
                      {item.type === 'repayment' ? '-' : '+'}₹
                      {item.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-[11px] text-charcoal-muted mt-0.5">{item.date}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
            Digital Bahi Khata
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Customer credit balances &amp; repayments
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddCustomer(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs min-h-[42px]"
        >
          <UserPlus className="w-4 h-4 text-lime" />
          Add
        </button>
      </div>

      {/* Hairline Summary Strip */}
      <div className="grid grid-cols-3 border-y border-borderline py-3.5 divide-x divide-borderline">
        <div className="pr-3">
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
            Outstanding
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-charcoal tabular-nums mt-0.5">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="px-3">
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
            Customers
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-charcoal tabular-nums mt-0.5">
            {customers.length}
          </div>
        </div>
        <div className="pl-3">
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
            Repaid
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-semantic-success tabular-nums mt-0.5">
            ₹{totalRepaid.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-borderline bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald min-h-[44px]"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyOutstanding((v) => !v)}
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold border transition min-h-[44px] ${
            onlyOutstanding
              ? 'bg-forest text-white border-forest'
              : 'bg-white text-charcoal border-borderline'
          }`}
        >
          {onlyOutstanding ? 'Showing Due Only' : 'Due Only'}
        </button>
      </div>

      {/* Ledger Rows + Desktop Detail Panel */}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          {filteredCustomers.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No customers found"
              description="Try another search or add a new customer."
              actionLabel="Add Customer"
              onAction={() => setShowAddCustomer(true)}
            />
          ) : (
            <div className="divide-y divide-borderline border-y border-borderline">
              {filteredCustomers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  selected={activeCustomer?.id === customer.id}
                  onSelect={(c) => {
                    setSelectedCustomerId(c.id);
                    if (window.innerWidth < 1024) setMobileDetailOpen(true);
                  }}
                  onQuickCredit={(c) => setEntryModal({ customer: c, type: 'credit' })}
                  onQuickRepay={(c) => setEntryModal({ customer: c, type: 'repayment' })}
                />
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:block lg:col-span-2">
          <div className="bg-white border border-borderline rounded-xl p-5 sticky top-20">
            {activeCustomer ? (
              renderCustomerDetailContent(activeCustomer)
            ) : (
              <p className="text-sm text-charcoal-muted text-center py-8">
                Select a customer to view history.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Detail Sheet */}
      {mobileDetailOpen && activeCustomer && (
        <div className="lg:hidden fixed inset-0 z-50 bg-charcoal/45 flex items-end">
          <div className="bg-white w-full rounded-t-2xl p-5 max-h-[88vh] overflow-y-auto safe-pb animate-fade-in">
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                className="p-2 rounded-lg hover:bg-ivory"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderCustomerDetailContent(activeCustomer)}
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddCustomer && (
        <div className="fixed inset-0 z-50 bg-charcoal/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-xl border border-borderline max-w-md w-full p-5 sm:p-6 space-y-4 safe-pb">
            <div className="flex items-center justify-between pb-2 border-b border-borderline">
              <h3 className="text-base font-bold text-charcoal">Add Customer</h3>
              <button
                type="button"
                onClick={() => setShowAddCustomer(false)}
                className="p-2 rounded-lg hover:bg-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="space-y-3.5">
              <FormField label="Customer Name" required>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Venkat"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold min-h-[46px]"
                />
              </FormField>
              <FormField label="Phone Number">
                <input
                  type="tel"
                  inputMode="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 98xxx xxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold min-h-[46px]"
                />
              </FormField>
              <FormField label="Notes (Optional)">
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Tea stall neighbour"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm min-h-[46px]"
                />
              </FormField>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest text-white font-bold text-sm min-h-[46px]"
              >
                Save Customer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Credit / Repayment Entry Modal */}
      {entryModal && (
        <div className="fixed inset-0 z-50 bg-charcoal/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-xl border border-borderline max-w-md w-full p-5 sm:p-6 space-y-4 safe-pb">
            <div className="flex items-center justify-between pb-2 border-b border-borderline">
              <h3 className="text-base font-bold text-charcoal">
                {entryModal.type === 'credit' ? 'Add Credit' : 'Record Repayment'} ·{' '}
                {entryModal.customer.name}
              </h3>
              <button
                type="button"
                onClick={() => setEntryModal(null)}
                className="p-2 rounded-lg hover:bg-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEntry} className="space-y-4">
              <FormField label="Amount" required>
                <AmountInput
                  value={entryAmount}
                  onChange={setEntryAmount}
                  placeholder="200"
                  autoFocus
                />
              </FormField>
              <FormField label="Note">
                <input
                  type="text"
                  value={entryDesc}
                  onChange={(e) => setEntryDesc(e.target.value)}
                  placeholder={
                    entryModal.type === 'credit'
                      ? 'e.g. Tomatoes & onions'
                      : 'e.g. Cash repayment'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm min-h-[46px]"
                />
              </FormField>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[46px]"
              >
                Confirm &amp; Update Balance
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Simulated WhatsApp Reminder */}
      {reminderCustomer && (
        <div className="fixed inset-0 z-50 bg-charcoal/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-xl border border-borderline max-w-md w-full p-5 sm:p-6 space-y-4 safe-pb">
            <div className="flex items-center justify-between pb-2 border-b border-borderline">
              <h3 className="text-base font-bold text-charcoal">Reminder Preview</h3>
              <button
                type="button"
                onClick={() => setReminderCustomer(null)}
                className="p-2 rounded-lg hover:bg-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-ivory border border-borderline rounded-xl p-4 space-y-1.5 text-xs sm:text-sm text-charcoal">
              <div className="font-bold text-forest">
                {reminderCustomer.name} ({reminderCustomer.phone})
              </div>
              <p className="leading-relaxed">
                Namaste {reminderCustomer.name} ji, gentle reminder from{' '}
                <strong>{user.businessName}</strong>. Your remaining balance is{' '}
                <strong>₹{reminderCustomer.outstandingBalance.toLocaleString('en-IN')}</strong>.
                Thank you.
              </p>
            </div>

            <p className="text-[11px] text-charcoal-muted">
              Simulated preview — does not send an automatic external message.
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Namaste ${reminderCustomer.name} ji, gentle reminder from ${user.businessName}. Your remaining balance is ₹${reminderCustomer.outstandingBalance.toLocaleString('en-IN')}. Thank you.`
                  );
                  pushToast({
                    type: 'success',
                    title: 'Copied',
                    description: 'Reminder text copied to clipboard.',
                  });
                  setReminderCustomer(null);
                }}
                className="flex-1 py-3 rounded-xl bg-forest text-white font-bold text-xs min-h-[44px]"
              >
                Copy Text
              </button>
              <button
                type="button"
                onClick={() => setReminderCustomer(null)}
                className="px-4 py-3 rounded-xl border border-borderline font-semibold text-xs min-h-[44px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
