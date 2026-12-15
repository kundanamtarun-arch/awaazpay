import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, ShieldCheck, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocalDate } from '../data/seedData';
import { GroupMemberCard } from '../components/ui/GroupMemberCard';
import { SavingsProgress } from '../components/ui/SavingsProgress';
import { AmountInput, FormField } from '../components/ui/FormField';

type TrustScreen =
  | 'overview'
  | 'members'
  | 'contributions'
  | 'loan-requests'
  | 'repayments'
  | 'ledger';

const SCREENS: { id: TrustScreen; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'members', label: 'Members' },
  { id: 'contributions', label: 'Contributions' },
  { id: 'loan-requests', label: 'Loans' },
  { id: 'repayments', label: 'Repayments' },
  { id: 'ledger', label: 'Ledger' },
];

export const TrustCirclePage: React.FC = () => {
  const {
    trustCircle,
    addTrustContribution,
    addTrustLoanRequest,
    reviewTrustLoanRequest,
    recordTrustLoanRepayment,
  } = useApp();

  const [activeScreen, setActiveScreen] = useState<TrustScreen>('overview');

  const [contribMemberId, setContribMemberId] = useState(trustCircle.members[0]?.id || '');
  const [contribAmount, setContribAmount] = useState(String(trustCircle.monthlyContribution));
  const [contribDate, setContribDate] = useState(formatLocalDate(0));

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

  const groupTarget = 40000;

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(contribAmount));
    if (!amt || amt <= 0) return;
    await addTrustContribution(contribMemberId, amt, contribDate);
  };

  const handleLoanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(loanAmount));
    if (!amt || amt <= 0 || !loanPurpose.trim()) return;
    await addTrustLoanRequest(loanMemberId, amt, loanPurpose.trim());
    setLoanPurpose('');
  };

  const handleRepaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayMemberId) return;
    const amt = Math.round(Number(repayAmount));
    if (!amt || amt <= 0) return;
    await recordTrustLoanRepayment(repayMemberId, amt);
    setRepayMemberId(null);
  };

  const contributionsList = trustCircle.ledger.filter((l) => l.type === 'contribution');
  const poolPct = Math.min(100, Math.round((trustCircle.totalGroupSavings / groupTarget) * 100));

  return (
    <div className="space-y-5">
      {/* Group Treasury Band */}
      <section className="bg-forest text-white rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-lime">
              {trustCircle.groupName}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight mt-1">Together, we save.</h1>
          </div>
          <span className="text-xs font-semibold text-white/80">
            {trustCircle.members.length} members
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="text-3xl font-extrabold tabular-nums tracking-tight">
            ₹{trustCircle.totalGroupSavings.toLocaleString('en-IN')}
          </div>
          <span className="text-xs text-lime font-semibold">
            {poolPct}% of ₹{groupTarget.toLocaleString('en-IN')} goal
          </span>
        </div>

        <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full bg-lime rounded-full" style={{ width: `${poolPct}%` }} />
        </div>

        <div className="grid grid-cols-3 pt-3 border-t border-white/15 text-xs">
          <div className="pr-2 border-r border-white/15">
            <div className="text-white/70">Monthly Share</div>
            <div className="font-bold text-sm tabular-nums mt-0.5">
              ₹{trustCircle.monthlyContribution}
            </div>
          </div>
          <div className="px-3 border-r border-white/15">
            <div className="text-white/70">Active Loans</div>
            <div className="font-bold text-sm text-lime tabular-nums mt-0.5">
              {trustCircle.activeLoansCount}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-white/70">Loan Balance</div>
            <div className="font-bold text-sm tabular-nums mt-0.5">
              ₹{totalOutstandingLoans.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Segmented Tabs */}
      <div
        className="flex items-center gap-4 border-b border-borderline overflow-x-auto scrollbar-hide"
        role="tablist"
      >
        {SCREENS.map((screen) => {
          const active = activeScreen === screen.id;
          return (
            <button
              key={screen.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveScreen(screen.id)}
              className={`pb-2.5 text-xs font-bold whitespace-nowrap border-b-2 transition min-h-[38px] ${
                active
                  ? 'border-forest text-forest'
                  : 'border-transparent text-charcoal-muted hover:text-charcoal'
              }`}
            >
              {screen.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {activeScreen === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveScreen('contributions')}
              className="py-3 px-4 rounded-xl bg-forest hover:bg-forest-dark text-white text-xs font-bold min-h-[46px]"
            >
              + Add Contribution
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('loan-requests')}
              className="py-3 px-4 rounded-xl bg-white border border-borderline hover:border-forest text-charcoal text-xs font-bold min-h-[46px]"
            >
              Loan Requests
            </button>
          </div>

          <div className="bg-white border border-borderline rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-muted">
                Repayment Progress
              </span>
              <button
                type="button"
                onClick={() => setActiveScreen('repayments')}
                className="text-xs font-bold text-forest hover:underline"
              >
                Manage →
              </button>
            </div>
            <SavingsProgress
              current={totalRepaidLoans}
              target={totalRepaidLoans + totalOutstandingLoans || 1}
              label="Total community loans repaid"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
                Recent Shared Activity
              </span>
              <button
                type="button"
                onClick={() => setActiveScreen('ledger')}
                className="text-xs font-bold text-forest hover:underline"
              >
                Full Ledger →
              </button>
            </div>
            <div className="divide-y divide-borderline border-t border-borderline">
              {trustCircle.ledger.slice(0, 3).map((entry) => (
                <div key={entry.id} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-charcoal">{entry.memberName}</div>
                    <div className="text-charcoal-muted capitalize">
                      {entry.type.replace('_', ' ')} · {entry.date}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-charcoal tabular-nums">
                      ₹{entry.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] font-mono text-charcoal-muted">
                      {entry.referenceId}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. MEMBERS */}
      {activeScreen === 'members' && (
        <div className="space-y-2">
          <p className="text-xs text-charcoal-muted">
            Phone numbers are masked to protect member privacy.
          </p>
          <div className="divide-y divide-borderline border-y border-borderline">
            {trustCircle.members.map((m) => (
              <GroupMemberCard
                key={m.id}
                member={m}
                onRepayClick={(mem) => {
                  setRepayMemberId(mem.id);
                  setRepayAmount(String(Math.min(500, mem.outstandingLoan)));
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. CONTRIBUTIONS */}
      {activeScreen === 'contributions' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleContributionSubmit}
            className="bg-white border border-borderline rounded-xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-base font-bold text-charcoal">Record Contribution</h2>
            <FormField label="Member">
              <select
                value={contribMemberId}
                onChange={(e) => setContribMemberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold bg-white min-h-[46px]"
              >
                {trustCircle.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Amount" required>
              <AmountInput value={contribAmount} onChange={setContribAmount} placeholder="500" />
            </FormField>
            <FormField label="Date">
              <input
                type="date"
                value={contribDate}
                onChange={(e) => setContribDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold min-h-[46px]"
              />
            </FormField>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[46px]"
            >
              Save Contribution
            </button>
          </form>

          <div className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
              Contribution History
            </h2>
            <div className="divide-y divide-borderline border-t border-borderline">
              {contributionsList.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold text-charcoal">{c.memberName}</div>
                    <div className="text-xs text-charcoal-muted">
                      {c.date} · {c.referenceId}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-semantic-success tabular-nums">
                      +₹{c.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-forest">{c.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. LOAN REQUESTS */}
      {activeScreen === 'loan-requests' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleLoanSubmit}
            className="bg-white border border-borderline rounded-xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-base font-bold text-charcoal">New Loan Request</h2>
            <FormField label="Member">
              <select
                value={loanMemberId}
                onChange={(e) => setLoanMemberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold bg-white min-h-[46px]"
              >
                {trustCircle.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Amount" required>
              <AmountInput value={loanAmount} onChange={setLoanAmount} placeholder="3000" />
            </FormField>
            <FormField label="Purpose" required>
              <input
                type="text"
                required
                value={loanPurpose}
                onChange={(e) => setLoanPurpose(e.target.value)}
                placeholder="e.g. Cart wheel repair"
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm min-h-[46px]"
              />
            </FormField>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[46px]"
            >
              Submit Request
            </button>
          </form>

          <div className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
              All Requests
            </h2>
            <div className="divide-y divide-borderline border-y border-borderline">
              {trustCircle.loanRequests.map((req) => {
                const badge =
                  req.status === 'Approved'
                    ? { icon: CheckCircle2, cls: 'text-semantic-success', label: 'Approved' }
                    : req.status === 'Rejected'
                      ? { icon: XCircle, cls: 'text-semantic-error', label: 'Rejected' }
                      : { icon: Clock, cls: 'text-semantic-warning', label: 'Pending' };
                const BadgeIcon = badge.icon;

                return (
                  <div key={req.id} className="py-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-charcoal">{req.memberName}</div>
                        <div className="text-xs text-charcoal-muted">{req.purpose}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-sm text-charcoal tabular-nums">
                          ₹{req.amount.toLocaleString('en-IN')}
                        </div>
                        <div
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5 ${badge.cls}`}
                        >
                          <BadgeIcon className="w-3 h-3" />
                          {badge.label}
                        </div>
                      </div>
                    </div>

                    {req.reasonNote && (
                      <p className="text-xs text-charcoal-muted">{req.reasonNote}</p>
                    )}

                    {req.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => reviewTrustLoanRequest(req.id, 'Approved')}
                          className="px-3.5 py-1.5 rounded-lg bg-forest text-white text-xs font-bold min-h-[38px]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewTrustLoanRequest(req.id, 'Rejected', 'Deferred by group review.')
                          }
                          className="px-3.5 py-1.5 rounded-lg border border-red-200 bg-semantic-errorBg text-semantic-error text-xs font-bold min-h-[38px]"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. REPAYMENTS */}
      {activeScreen === 'repayments' && (
        <div className="divide-y divide-borderline border-y border-borderline">
          {trustCircle.members
            .filter((m) => m.loanAmountOriginal > 0)
            .map((m) => (
              <div key={m.id} className="py-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-charcoal">{m.name}</div>
                    <div className="text-xs text-charcoal-muted">{m.loanPurpose}</div>
                  </div>
                  <span className="text-xs font-bold text-charcoal tabular-nums">
                    {m.outstandingLoan === 0
                      ? 'Repaid'
                      : `₹${m.outstandingLoan.toLocaleString('en-IN')} left`}
                  </span>
                </div>

                <SavingsProgress
                  current={m.loanRepaid}
                  target={m.loanAmountOriginal}
                  label="Loan Repayment"
                />

                {m.outstandingLoan > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRepayMemberId(m.id);
                      setRepayAmount(String(Math.min(500, m.outstandingLoan)));
                    }}
                    className="px-4 py-2 rounded-lg bg-forest text-white text-xs font-bold min-h-[40px]"
                  >
                    Record Repayment
                  </button>
                )}
              </div>
            ))}
        </div>
      )}

      {/* 6. SHARED LEDGER */}
      {activeScreen === 'ledger' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-charcoal-muted">
            <span>Chronological Group Ledger</span>
            <span className="inline-flex items-center gap-1 font-semibold text-forest">
              <ShieldCheck className="w-3.5 h-3.5" /> Demo Verification
            </span>
          </div>

          <div className="divide-y divide-borderline border-y border-borderline">
            {trustCircle.ledger.map((entry) => {
              const statusCls =
                entry.status === 'Rejected (Demo)'
                  ? 'text-semantic-error'
                  : entry.status === 'Pending Review'
                    ? 'text-semantic-warning'
                    : 'text-semantic-success';

              return (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-charcoal">{entry.memberName}</div>
                    <div className="text-xs text-charcoal-muted capitalize">
                      {entry.type.replace('_', ' ')} · {entry.date}
                    </div>
                    <div className="text-[10px] font-mono text-charcoal-muted">
                      {entry.referenceId} · {entry.verificationHash}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-charcoal tabular-nums">
                      ₹{entry.amount.toLocaleString('en-IN')}
                    </div>
                    <div className={`text-[11px] font-semibold ${statusCls}`}>{entry.status}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Repayment Modal */}
      {repayMemberId && (
        <div className="fixed inset-0 z-50 bg-charcoal/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-xl border border-borderline max-w-sm w-full p-5 sm:p-6 space-y-4 safe-pb">
            <div className="flex items-center justify-between pb-2 border-b border-borderline">
              <h3 className="text-base font-bold text-charcoal">Record Loan Repayment</h3>
              <button
                type="button"
                onClick={() => setRepayMemberId(null)}
                className="p-2 rounded-lg hover:bg-ivory"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRepaymentSubmit} className="space-y-4">
              <FormField label="Amount" required>
                <AmountInput
                  value={repayAmount}
                  onChange={setRepayAmount}
                  placeholder="500"
                  autoFocus
                />
              </FormField>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest text-white font-bold text-sm min-h-[46px]"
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
