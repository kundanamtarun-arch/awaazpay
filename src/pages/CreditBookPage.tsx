import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  MessageCircle,
  Phone,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';

export const CreditBookPage: React.FC = () => {
  const { customers, addCustomer, recordCustomerEntry, user, pushToast } = useApp();

  const [search, setSearch] = useState('');
  const [onlyOutstanding, setOnlyOutstanding] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    customers[0]?.id || ''
  );

  // Add Customer modal
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Record credit/repayment modal
  const [entryModal, setEntryModal] = useState<{
    customer: Customer;
    type: 'credit' | 'repayment';
  } | null>(null);
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDesc, setEntryDesc] = useState('');

  // Simulated WhatsApp Reminder preview modal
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-turmeric-light flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-turmeric-dark" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal">
              Customer Credit Book — Digital Bahi Khata
            </h1>
            <p className="text-sm text-charcoal-muted mt-0.5">
              Total Outstanding Credit:{' '}
              <strong className="text-amber-800">
                ₹{totalOutstanding.toLocaleString('en-IN')}
              </strong>{' '}
              across {customers.filter((c) => c.outstandingBalance > 0).length} customers
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAddCustomer(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-sm shrink-0"
        >
          <UserPlus className="w-4 h-4 text-turmeric" />
          Add Customer
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer by name or phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderline bg-cream text-sm focus:outline-none focus:ring-2 focus:ring-emerald"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyOutstanding((v) => !v)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
            onlyOutstanding
              ? 'bg-forest text-white border-forest'
              : 'bg-cream text-charcoal border-borderline hover:bg-cream-muted'
          }`}
        >
          {onlyOutstanding ? 'Showing: Outstanding Only' : 'Filter: Outstanding Balances'}
        </button>
      </div>

      <div className="grid lg:grid-cols-5 gap-5">
        {/* Customer Cards List */}
        <div className="lg:col-span-3 grid sm:grid-cols-2 gap-4 content-start">
          {filteredCustomers.length === 0 ? (
            <div className="sm:col-span-2 bg-white rounded-3xl border border-borderline p-8 text-center">
              <p className="font-bold text-charcoal">No matching customers found</p>
            </div>
          ) : (
            filteredCustomers.map((customer) => {
              const selected = activeCustomer?.id === customer.id;
              return (
                <div
                  key={customer.id}
                  onClick={() => setSelectedCustomerId(customer.id)}
                  className={`rounded-3xl border p-5 cursor-pointer transition space-y-4 ${
                    selected
                      ? 'bg-white border-2 border-forest shadow-soft'
                      : 'bg-white border-borderline shadow-card hover:border-emerald/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold text-charcoal">{customer.name}</h2>
                      <div className="text-xs text-charcoal-muted flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" /> {customer.phone}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                        customer.outstandingBalance > 0
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-light text-forest'
                      }`}
                    >
                      ₹{customer.outstandingBalance.toLocaleString('en-IN')} due
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-cream rounded-2xl p-2.5 border border-borderline">
                    <div>
                      <div className="text-[10px] font-semibold text-charcoal-muted">Credit</div>
                      <div className="text-xs font-extrabold text-charcoal">
                        ₹{customer.totalCredit.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-charcoal-muted">Repaid</div>
                      <div className="text-xs font-extrabold text-emerald-dark">
                        ₹{customer.amountRepaid.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-charcoal-muted">Last Tx</div>
                      <div className="text-[11px] font-bold text-charcoal">
                        {customer.lastTransactionDate.slice(5)}
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setEntryModal({ customer, type: 'credit' })}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs border border-amber-200"
                    >
                      + Credit
                    </button>
                    <button
                      type="button"
                      onClick={() => setEntryModal({ customer, type: 'repayment' })}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-light hover:bg-emerald/25 text-forest font-bold text-xs border border-emerald/25"
                    >
                      + Repaid
                    </button>
                    <button
                      type="button"
                      onClick={() => setReminderCustomer(customer)}
                      className="py-2 px-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-xs inline-flex items-center gap-1"
                      title="Preview WhatsApp Reminder"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-turmeric" />
                      Remind
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Individual Customer Timeline */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card h-fit">
          {activeCustomer ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-borderline">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald">
                    Customer Timeline
                  </div>
                  <h2 className="text-xl font-extrabold text-charcoal">{activeCustomer.name}</h2>
                  <p className="text-xs text-charcoal-muted mt-0.5">
                    {activeCustomer.notes || activeCustomer.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReminderCustomer(activeCustomer)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-forest-soft text-forest text-xs font-extrabold hover:bg-emerald-light"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Remind Customer
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {activeCustomer.history.length === 0 ? (
                  <p className="text-sm text-charcoal-muted py-4 text-center">
                    No transactions recorded for {activeCustomer.name} yet.
                  </p>
                ) : (
                  activeCustomer.history.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 p-3 rounded-2xl bg-cream border border-borderline"
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          item.type === 'repayment'
                            ? 'bg-emerald-light text-emerald-dark'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.type === 'repayment' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold uppercase text-charcoal-muted">
                            {item.type === 'credit' ? 'Credit Given' : 'Repayment Received'}
                          </span>
                          <span
                            className={`text-sm font-extrabold ${
                              item.type === 'repayment' ? 'text-emerald-dark' : 'text-amber-800'
                            }`}
                          >
                            {item.type === 'repayment' ? '-' : '+'}₹
                            {item.amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-charcoal mt-0.5">
                          {item.description}
                        </p>
                        <p className="text-[11px] text-charcoal-muted mt-0.5">{item.date}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-charcoal-muted text-center py-8">
              Select a customer to view their transaction timeline.
            </p>
          )}
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAddCustomer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal">Add New Customer</h3>
              <button
                type="button"
                onClick={() => setShowAddCustomer(false)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Venkat"
                  className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 98xxx xxxxx"
                  className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Nearby grocery shop"
                  className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-forest text-white font-bold text-sm"
              >
                <Plus className="w-4 h-4 inline mr-1" /> Save Customer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Credit / Repayment Entry Modal */}
      {entryModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal">
                {entryModal.type === 'credit' ? 'Record Credit Given' : 'Record Repayment'} —{' '}
                {entryModal.customer.name}
              </h3>
              <button
                type="button"
                onClick={() => setEntryModal(null)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEntry} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  placeholder="e.g. 200"
                  className="w-full px-4 py-3 rounded-xl border border-borderline text-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Note / Items
                </label>
                <input
                  type="text"
                  value={entryDesc}
                  onChange={(e) => setEntryDesc(e.target.value)}
                  placeholder={
                    entryModal.type === 'credit'
                      ? 'e.g. Tomatoes & onions on credit'
                      : 'e.g. Cash repayment'
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-borderline text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-sm"
              >
                Confirm &amp; Update Balance
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Simulated WhatsApp Reminder Preview Modal */}
      {reminderCustomer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald" />
                <h3 className="text-lg font-extrabold text-charcoal">
                  Simulated WhatsApp Reminder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReminderCustomer(null)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#E7F8EE] border border-emerald/30 p-4 space-y-2 text-sm text-charcoal">
              <div className="text-xs font-bold text-forest">
                Preview for {reminderCustomer.name} ({reminderCustomer.phone})
              </div>
              <p className="leading-relaxed">
                Namaste {reminderCustomer.name} ji, gentle reminder from{' '}
                <strong>{user.businessName}</strong>. Your current balance in our Bahi Khata is{' '}
                <strong>₹{reminderCustomer.outstandingBalance.toLocaleString('en-IN')}</strong>.
                Please settle at your convenience. Thank you! 🙏
              </p>
            </div>

            <p className="text-xs text-charcoal-muted">
              Demo notice: This preview demonstrates the message format and does not send an actual
              WhatsApp message.
            </p>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Namaste ${reminderCustomer.name} ji, gentle reminder from ${user.businessName}. Your current balance is ₹${reminderCustomer.outstandingBalance.toLocaleString('en-IN')}. Thank you!`
                  );
                  pushToast({
                    type: 'success',
                    title: 'Reminder Text Copied',
                    description: 'Ready to paste manually when needed (no auto-message sent).',
                  });
                  setReminderCustomer(null);
                }}
                className="flex-1 py-3 rounded-2xl bg-forest text-white font-bold text-sm"
              >
                Copy Reminder Preview
              </button>
              <button
                type="button"
                onClick={() => setReminderCustomer(null)}
                className="px-4 py-3 rounded-2xl border border-borderline font-bold text-sm"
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
