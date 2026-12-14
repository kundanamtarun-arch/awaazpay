import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Download,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocalDate } from '../data/seedData';
import {
  exportReportCsv,
  generatePdfReportWindow,
  ReportType,
} from '../services/exportService';

const REPORT_OPTIONS: { id: ReportType; title: string; desc: string }[] = [
  {
    id: 'daily_sales',
    title: 'Daily Sales Report',
    desc: 'All income entries from vegetable & shop sales',
  },
  {
    id: 'weekly_income_expense',
    title: 'Weekly Income & Expense Report',
    desc: 'Complete inflows, stock purchases, and operating costs',
  },
  {
    id: 'monthly_pnl',
    title: 'Monthly Profit & Loss Summary',
    desc: 'Net earnings vs expenses summary for business review',
  },
  {
    id: 'customer_credit',
    title: 'Customer Credit Statement',
    desc: 'Digital Bahi Khata balances, repayments, and dues',
  },
  {
    id: 'savings',
    title: 'Savings Report',
    desc: 'Personal shop savings & emergency reserve deposits',
  },
  {
    id: 'trust_circle',
    title: 'Trust Circle Contribution Report',
    desc: "Sakhi Women's Savings Circle shared ledger summary",
  },
];

export const ReportsPage: React.FC = () => {
  const {
    user,
    transactions,
    customers,
    trustCircle,
    pushToast,
    guidedDemo,
    markDemoStepDone,
  } = useApp();

  const [reportType, setReportType] = useState<ReportType>('monthly_pnl');
  const [startDate, setStartDate] = useState(formatLocalDate(30));
  const [endDate, setEndDate] = useState(formatLocalDate(0));
  const [consentModalAction, setConsentModalAction] = useState<'csv' | 'pdf' | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  const filteredTx = useMemo(
    () => transactions.filter((t) => t.date >= startDate && t.date <= endDate),
    [transactions, startDate, endDate]
  );

  const summary = useMemo(() => {
    const income = filteredTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = filteredTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const savings = filteredTx
      .filter((t) => t.type === 'savings')
      .reduce((s, t) => s + t.amount, 0);
    const creditOutstanding = customers.reduce((s, c) => s + c.outstandingBalance, 0);

    return {
      income,
      expense,
      netProfit: income - expense,
      savings,
      creditOutstanding,
    };
  }, [filteredTx, customers]);

  const activeReportMeta = REPORT_OPTIONS.find((r) => r.id === reportType) || REPORT_OPTIONS[0];

  const handleRequestExport = (kind: 'csv' | 'pdf') => {
    setConsentChecked(false);
    setConsentModalAction(kind);
  };

  const handleConfirmExport = () => {
    if (!consentChecked || !consentModalAction) return;

    if (consentModalAction === 'csv') {
      exportReportCsv({
        reportType,
        user,
        transactions,
        customers,
        trustCircle,
        startDate,
        endDate,
      });
      pushToast({
        type: 'success',
        title: 'CSV Report Downloaded',
        description: `${activeReportMeta.title} exported with your explicit consent.`,
      });
    } else {
      const tableData =
        reportType === 'customer_credit'
          ? {
              headers: ['Customer', 'Phone', 'Total Credit', 'Repaid', 'Outstanding'],
              rows: customers.map((c) => [
                c.name,
                c.phone,
                `₹${c.totalCredit.toLocaleString('en-IN')}`,
                `₹${c.amountRepaid.toLocaleString('en-IN')}`,
                `₹${c.outstandingBalance.toLocaleString('en-IN')}`,
              ]),
            }
          : reportType === 'trust_circle'
            ? {
                headers: ['Reference ID', 'Member', 'Type', 'Amount', 'Date', 'Status'],
                rows: trustCircle.ledger.map((l) => [
                  l.referenceId,
                  l.memberName,
                  l.type.replace('_', ' '),
                  `₹${l.amount.toLocaleString('en-IN')}`,
                  l.date,
                  l.status,
                ]),
              }
            : {
                headers: ['Date', 'Type', 'Category', 'Description', 'Amount'],
                rows: filteredTx.slice(0, 30).map((t) => [
                  t.date,
                  t.type.toUpperCase(),
                  t.category,
                  t.description,
                  `₹${t.amount.toLocaleString('en-IN')}`,
                ]),
              };

      generatePdfReportWindow({
        title: activeReportMeta.title,
        user,
        startDate,
        endDate,
        summaryRows: [
          { label: 'Total Income', value: `₹${summary.income.toLocaleString('en-IN')}` },
          { label: 'Total Expenses', value: `₹${summary.expense.toLocaleString('en-IN')}` },
          { label: 'Net Profit', value: `₹${summary.netProfit.toLocaleString('en-IN')}` },
          { label: 'Savings Recorded', value: `₹${summary.savings.toLocaleString('en-IN')}` },
        ],
        tableHeaders: tableData.headers,
        tableRows: tableData.rows,
      });

      pushToast({
        type: 'success',
        title: 'PDF Report Ready',
        description: 'Printable PDF view opened with your explicit consent.',
      });
    }

    if (guidedDemo.active && guidedDemo.currentStep === 7) {
      markDemoStepDone(7);
    }
    setConsentModalAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-soft flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-6 h-6 text-forest" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal">
              Financial Reports &amp; Digital Financial Identity
            </h1>
            <p className="text-sm text-charcoal-muted mt-0.5">
              Organize your shop records into clear, consent-based statements.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleRequestExport('csv')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border-2 border-forest text-forest hover:bg-forest-soft font-extrabold text-sm"
          >
            <Download className="w-4 h-4" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => handleRequestExport('pdf')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-sm"
          >
            <FileText className="w-4 h-4 text-turmeric" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Report Selector + Date Range */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="text-base font-extrabold text-charcoal">Choose Report Type</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {REPORT_OPTIONS.map((opt) => {
              const active = reportType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setReportType(opt.id)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    active
                      ? 'bg-forest text-white border-forest shadow-sm'
                      : 'bg-cream text-charcoal border-borderline hover:border-forest'
                  }`}
                >
                  <div className="font-extrabold text-sm">{opt.title}</div>
                  <div
                    className={`text-xs mt-1 ${
                      active ? 'text-white/80' : 'text-charcoal-muted'
                    }`}
                  >
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="text-base font-extrabold text-charcoal">Date Range &amp; Summary</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">From Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">To Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-cream border border-borderline p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Business</span>
              <strong className="text-charcoal">{user.businessName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Period Income</span>
              <strong className="text-forest">₹{summary.income.toLocaleString('en-IN')}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-muted">Period Expenses</span>
              <strong className="text-charcoal">₹{summary.expense.toLocaleString('en-IN')}</strong>
            </div>
            <div className="flex justify-between pt-2 border-t border-borderline">
              <span className="font-bold text-charcoal">Net Profit</span>
              <strong className="text-emerald-dark">
                ₹{summary.netProfit.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Report Live Preview */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-charcoal">
              Preview: {activeReportMeta.title}
            </h2>
            <p className="text-xs text-charcoal-muted">
              {user.businessName} · {startDate} to {endDate}
            </p>
          </div>
          <span className="text-xs font-bold text-forest bg-forest-soft px-3 py-1 rounded-full">
            Export requires explicit consent
          </span>
        </div>

        <div className="overflow-x-auto">
          {reportType === 'customer_credit' ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderline text-xs uppercase text-charcoal-muted">
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total Credit</th>
                  <th className="py-2 pr-4">Repaid</th>
                  <th className="py-2">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-bold">{c.name}</td>
                    <td className="py-2.5 pr-4">₹{c.totalCredit.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 pr-4 text-emerald-dark">
                      ₹{c.amountRepaid.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 font-extrabold text-amber-800">
                      ₹{c.outstandingBalance.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'trust_circle' ? (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderline text-xs uppercase text-charcoal-muted">
                  <th className="py-2 pr-4">Ref ID</th>
                  <th className="py-2 pr-4">Member</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {trustCircle.ledger.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">{l.referenceId}</td>
                    <td className="py-2.5 pr-4 font-bold">{l.memberName}</td>
                    <td className="py-2.5 pr-4 capitalize">{l.type.replace('_', ' ')}</td>
                    <td className="py-2.5 pr-4 font-bold">₹{l.amount.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 text-xs text-charcoal-muted">{l.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-borderline text-xs uppercase text-charcoal-muted">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Description</th>
                  <th className="py-2">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {(reportType === 'daily_sales'
                  ? filteredTx.filter((t) => t.type === 'income')
                  : reportType === 'savings'
                    ? filteredTx.filter((t) => t.type === 'savings')
                    : filteredTx
                )
                  .slice(0, 12)
                  .map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-4 text-xs text-charcoal-muted">{t.date}</td>
                      <td className="py-2.5 pr-4 capitalize font-semibold">{t.type}</td>
                      <td className="py-2.5 pr-4 text-xs">{t.category}</td>
                      <td className="py-2.5 pr-4">{t.description}</td>
                      <td className="py-2.5 font-extrabold">₹{t.amount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Build Your Financial Identity */}
      <section className="bg-forest text-white rounded-3xl p-6 sm:p-8 shadow-soft space-y-3">
        <div className="inline-flex items-center gap-2 text-turmeric text-xs font-extrabold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          Build Your Financial Identity
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold">
          Turn Everyday Cashflow Into Organized Documentation
        </h2>
        <p className="text-sm text-white/85 leading-relaxed max-w-3xl">
          Small merchants and Women&apos;s Self-Help Groups often struggle when approaching banks,
          microfinance institutions, or welfare schemes because handwritten notebooks are hard to
          verify. Maintaining consistent, consent-based digital records in AwaazPay helps you
          prepare organized business summaries whenever you choose to share them.
        </p>
        <p className="text-xs text-white/75 pt-2 border-t border-white/15">
          Important transparency note: These self-recorded statements assist with record
          organization and documentation readiness only. They do not generate an official credit
          score or guarantee loan approval or institutional acceptance.
        </p>
      </section>

      {/* Explicit Export Consent Modal */}
      {consentModalAction && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-borderline max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-forest" />
              <h3 className="text-lg font-extrabold text-charcoal">
                Export Consent Confirmation
              </h3>
            </div>

            <div className="rounded-2xl bg-cream border border-borderline p-4 text-xs sm:text-sm text-charcoal space-y-2 leading-relaxed">
              <p>
                You are exporting <strong>{activeReportMeta.title}</strong> ({startDate} to{' '}
                {endDate}) as a{' '}
                <strong>{consentModalAction.toUpperCase()}</strong> file.
              </p>
              <p className="text-charcoal-muted text-xs">
                AwaazPay never shares your financial records automatically. Files are generated
                locally on your device only after your explicit approval.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setConsentChecked((c) => !c)}
              className="w-full flex items-start gap-3 p-3.5 rounded-2xl border border-borderline hover:bg-cream text-left"
            >
              {consentChecked ? (
                <CheckSquare className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-charcoal-muted shrink-0 mt-0.5" />
              )}
              <span className="text-xs font-bold text-charcoal">
                I explicitly approve exporting my selected AwaazPay financial history to my device.
              </span>
            </button>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConsentModalAction(null)}
                className="flex-1 py-3 rounded-2xl border border-borderline font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!consentChecked}
                onClick={handleConfirmExport}
                className="flex-1 py-3 rounded-2xl bg-forest disabled:bg-gray-300 text-white font-extrabold text-sm transition"
              >
                Approve &amp; Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
