import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  HandCoins,
  PlusCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocalDate } from '../data/seedData';

export const TrustCirclePage: React.FC = () => {
  const {
    trustCircle,
    addTrustContribution,
    addTrustLoanRequest,
    recordTrustLoanRepayment,
  } = useApp();

  const [showContributionModal, setShowContributionModal] = useState(false);
  const [contribMemberId, setContribMemberId] = useState(trustCircle.members[0]?.id || '');
  const [contribAmount, setContribAmount] = useState(String(trustCircle.monthlyContribution));
  const [contribDate, setContribDate] = useState(formatLocalDate(0));

  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanMemberId, setLoanMemberId] = useState(trustCircle.members[3]?.id || '');
  const [loanAmount, setLoanAmount] = useState('3000');
  const [loanPurpose, setLoanPurpose] = useState('');

  const [repayMemberId, setRepayMemberId] = useState<string | null>(null);
  const [repayAmount, setRepayAmount] = useState('500');

  const totalOutstandingLoans = useMemo(
    () => trustCircle.members.reduce((s, m) => s + m.outstandingLoan, 0),
    [trustCircle.members]
  );

  const totalRepaidLoans = useMemo(
    () => trustCircle.members.reduce((s, m) => s + m.loanRepaid, 0),
    [trustCircle.members]
  );

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(contribAmount));
    if (!amt || amt <= 0) return;
    await addTrustContribution(contribMemberId, amt, contribDate);
    setShowContributionModal(false);
  };

  const handleLoanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(loanAmount));
    if (!amt || amt <= 0 || !loanPurpose.trim()) return;
    await addTrustLoanRequest(loanMemberId, amt, loanPurpose.trim());
    setLoanPurpose('');
    setShowLoanModal(false);
  };

  const handleRepaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayMemberId) return;
    const amt = Math.round(Number(repayAmount));
    if (!amt || amt <= 0) return;
    await recordTrustLoanRepayment(repayMemberId, amt);
    setRepayMemberId(null);
  };

  const maxMemberSaving = Math.max(
    4500,
    ...trustCircle.members.map((m) => m.totalSavings)
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-forest text-white rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-turmeric text-xs font-extrabold">
            <Users className="w-3.5 h-3.5" />
            Trust Circle · Women&apos;s Self-Help Group
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{trustCircle.groupName}</h1>
          <p className="text-sm text-white/85">
            &ldquo;Together, We Save. Together, We Grow.&rdquo; — Transparent group savings,
            contributions, and community loans.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowContributionModal(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-turmeric hover:bg-turmeric-dark text-charcoal font-extrabold text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Add Contribution
          </button>
          <button
            type="button"
            onClick={() => setShowLoanModal(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm"
          >
            <HandCoins className="w-4 h-4 text-turmeric" />
            New Loan Request
          </button>
        </div>
      </div>

      {/* E. Group Dashboard Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Total Group Savings</div>
          <div className="text-2xl font-extrabold text-forest mt-1.5">
            ₹{trustCircle.totalGroupSavings.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-emerald-dark font-semibold mt-1">
            {trustCircle.members.length} active members
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Monthly Contribution</div>
          <div className="text-2xl font-extrabold text-charcoal mt-1.5">
            ₹{trustCircle.monthlyContribution.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-charcoal-muted mt-1">100% member participation</div>
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Active Loans</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1.5">
            {trustCircle.activeLoansCount}
          </div>
          <div className="text-xs text-charcoal-muted mt-1">
            ₹{totalOutstandingLoans.toLocaleString('en-IN')} outstanding
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-4 sm:p-5 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Repayment Progress</div>
          <div className="text-2xl font-extrabold text-emerald-dark mt-1.5">
            ₹{totalRepaidLoans.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-charcoal-muted mt-1">
            {totalRepaidLoans + totalOutstandingLoans > 0
              ? `${Math.round(
                  (totalRepaidLoans / (totalRepaidLoans + totalOutstandingLoans)) * 100
                )}% repaid`
              : 'No loans'}
          </div>
        </div>
      </section>

      {/* Visual Savings Progress Chart + Active Loans */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-charcoal">
              Member Savings &amp; Participation Chart
            </h2>
            <p className="text-xs text-charcoal-muted">
              Cumulative member contributions in {trustCircle.groupName}
            </p>
          </div>
          <div className="space-y-3">
            {trustCircle.members.map((m) => (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-charcoal">
                    {m.name}{' '}
                    <span className="font-normal text-charcoal-muted">({m.role})</span>
                  </span>
                  <span className="text-forest">₹{m.totalSavings.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-2.5 rounded-full bg-cream-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald transition-all"
                    style={{ width: `${Math.min(100, (m.totalSavings / maxMemberSaving) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Loans & Repayments */}
        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-charcoal">Community Loans</h2>
              <p className="text-xs text-charcoal-muted">
                Track loan approvals, purposes &amp; repayments
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLoanModal(true)}
              className="text-xs font-extrabold text-forest hover:underline"
            >
              + Request Loan
            </button>
          </div>

          <div className="space-y-3">
            {trustCircle.members
              .filter((m) => m.loanAmountOriginal > 0)
              .map((m) => {
                const pct =
                  m.loanAmountOriginal > 0
                    ? Math.round((m.loanRepaid / m.loanAmountOriginal) * 100)
                    : 0;
                return (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-cream border border-borderline p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-charcoal">{m.name}</div>
                        <div className="text-xs text-charcoal-muted">{m.loanPurpose}</div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                          m.outstandingLoan === 0
                            ? 'bg-emerald-light text-forest'
                            : 'bg-turmeric-light text-charcoal'
                        }`}
                      >
                        {m.outstandingLoan === 0 ? 'Repaid' : `₹${m.outstandingLoan} left`}
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-white border border-borderline overflow-hidden">
                      <div
                        className="h-full bg-forest rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-charcoal-muted">
                        Repaid ₹{m.loanRepaid.toLocaleString('en-IN')} of ₹
                        {m.loanAmountOriginal.toLocaleString('en-IN')} ({pct}%)
                      </span>
                      {m.outstandingLoan > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setRepayMemberId(m.id);
                            setRepayAmount(String(Math.min(500, m.outstandingLoan)));
                          }}
                          className="px-3 py-1 rounded-xl bg-forest text-white font-bold text-xs"
                        >
                          Record Repayment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Member Profiles Grid */}
      <section className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-charcoal">
            Group Member Profiles (Privacy-Safe View)
          </h2>
          <p className="text-xs text-charcoal-muted">
            Phone numbers are masked in shared SHG views to protect member privacy.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {trustCircle.members.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-cream border border-borderline p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-charcoal">{m.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-borderline text-forest">
                  {m.role}
                </span>
              </div>
              <div className="text-xs text-charcoal-muted">
                {m.phoneMasked} · {m.monthsContributed} months
              </div>
              <div className="pt-1 border-t border-borderline flex justify-between text-xs">
                <span>Savings:</span>
                <strong className="text-forest">₹{m.totalSavings.toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex justify-between text-xs">
                <span>Loan Due:</span>
                <strong className={m.outstandingLoan > 0 ? 'text-amber-800' : 'text-charcoal-muted'}>
                  ₹{m.outstandingLoan.toLocaleString('en-IN')}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* C & D. Transparent Shared Ledger & Demo Verification */}
      <section className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-charcoal">
              Transparent Shared Ledger
            </h2>
            <p className="text-xs text-charcoal-muted">
              Every contribution, loan, and repayment carries a simulated demo verification ID for
              group transparency.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-soft text-forest text-xs font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
            Demo Verification Active (Non-binding Prototype)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-borderline text-xs uppercase text-charcoal-muted">
                <th className="py-2.5 pr-4">Reference ID</th>
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {trustCircle.ledger.map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-forest">
                    {entry.referenceId}
                    <div className="text-[10px] text-charcoal-muted font-normal">
                      {entry.verificationHash}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-bold text-charcoal">{entry.memberName}</td>
                  <td className="py-3 pr-4 capitalize text-xs font-semibold text-charcoal-muted">
                    {entry.type.replace('_', ' ')}
                  </td>
                  <td className="py-3 pr-4 font-extrabold text-charcoal">
                    ₹{entry.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pr-4 text-xs text-charcoal-muted">{entry.date}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-light text-forest text-xs font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {entry.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contribution Modal */}
      {showContributionModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal">Record Group Contribution</h3>
              <button
                type="button"
                onClick={() => setShowContributionModal(false)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleContributionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">Member</label>
                <select
                  value={contribMemberId}
                  onChange={(e) => setContribMemberId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-bold bg-white"
                >
                  {trustCircle.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-muted mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="50"
                    required
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-base font-extrabold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-muted mb-1">Date</label>
                  <input
                    type="date"
                    value={contribDate}
                    onChange={(e) => setContribDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-forest text-white font-extrabold text-sm"
              >
                Save &amp; Update Group Savings
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Loan Request Modal */}
      {showLoanModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal">Create Community Loan Request</h3>
              <button
                type="button"
                onClick={() => setShowLoanModal(false)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleLoanSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">Member</label>
                <select
                  value={loanMemberId}
                  onChange={(e) => setLoanMemberId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-bold bg-white"
                >
                  {trustCircle.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Requested Amount (₹)
                </label>
                <input
                  type="number"
                  min="100"
                  required
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-base font-extrabold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">Purpose</label>
                <input
                  type="text"
                  required
                  value={loanPurpose}
                  onChange={(e) => setLoanPurpose(e.target.value)}
                  placeholder="e.g. Vegetable cart wheel repair & stock"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-forest text-white font-extrabold text-sm"
              >
                Submit &amp; Approve Loan (Demo)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Loan Repayment Modal */}
      {repayMemberId && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-charcoal">Record Loan Repayment</h3>
              <button
                type="button"
                onClick={() => setRepayMemberId(null)}
                className="p-1.5 rounded-xl hover:bg-cream-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRepaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Repayment Amount (₹)
                </label>
                <input
                  type="number"
                  min="50"
                  required
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-lg font-extrabold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-forest text-white font-extrabold text-sm"
              >
                Verify &amp; Record Repayment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
