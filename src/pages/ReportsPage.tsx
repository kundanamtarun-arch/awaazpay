import React, { useMemo, useState } from 'react';
import { CheckSquare, Download, FileText, ShieldCheck, Square } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLocalDate } from '../data/seedData';
import {
  exportReportCsv,
  generatePdfReportWindow,
  ReportType,
} from '../services/exportService';
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog';

type PeriodPreset = 'daily' | 'weekly' | 'monthly' | 'custom';

const REPORT_OPTIONS: { id: ReportType; title: string }[] = [
  { id: 'monthly_pnl', title: 'Profit & Loss' },
  { id: 'daily_sales', title: 'Sales Ledger' },
  { id: 'weekly_income_expense', title: 'Cashflow' },
  { id: 'customer_credit', title: 'Customer Credit' },
  { id: 'savings', title: 'Savings' },
  { id: 'trust_circle', title: 'Trust Circle' },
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
  const [period, setPeriod] = useState<PeriodPreset>('monthly');
  const [startDate, setStartDate] = useState(formatLocalDate(29));
  const [endDate, setEndDate] = useState(formatLocalDate(0));
  const [consentModalAction, setConsentModalAction] = useState<'csv' | 'pdf' | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  const applyPeriod = (preset: PeriodPreset) => {
    setPeriod(preset);
    const today = formatLocalDate(0);
    if (preset === 'daily') {
      setStartDate(today);
      setEndDate(today);
    } else if (preset === 'weekly') {
      setStartDate(formatLocalDate(6));
      setEndDate(today);
    } else if (preset === 'monthly') {
      setStartDate(formatLocalDate(29));
      setEndDate(today);
    }
  };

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
        title: 'CSV Downloaded',
        description: `${activeReportMeta.title} exported with your consent.`,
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
          {
            label: 'Customer Credit',
            value: `₹${summary.creditOutstanding.toLocaleString('en-IN')}`,
          },
          { label: 'Savings', value: `₹${summary.savings.toLocaleString('en-IN')}` },
        ],
        tableHeaders: tableData.headers,
        tableRows: tableData.rows,
      });

      pushToast({
        type: 'success',
        title: 'PDF Statement Ready',
        description: 'Formatted report opened for printing or saving as PDF.',
      });
    }

    if (guidedDemo.active && guidedDemo.currentStep === 7) {
      markDemoStepDone(7);
    }
    setConsentModalAction(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
            Reports &amp; Financial Identity
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Consent-based statements for review or documentation.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setConsentChecked(false);
              setConsentModalAction('csv');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-borderline hover:border-forest text-charcoal font-bold text-xs min-h-[42px]"
          >
            <Download className="w-3.5 h-3.5 text-forest" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setConsentChecked(false);
              setConsentModalAction('pdf');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs min-h-[42px]"
          >
            <FileText className="w-3.5 h-3.5 text-lime" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Period Filter */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {(['daily', 'weekly', 'monthly', 'custom'] as PeriodPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => applyPeriod(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize border whitespace-nowrap min-h-[36px] ${
                period === p
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-charcoal border-borderline'
              }`}
            >
              {p === 'custom' ? 'Custom' : p}
            </button>
          ))}
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-borderline bg-white text-xs font-semibold min-h-[40px]"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-borderline bg-white text-xs font-semibold min-h-[40px]"
            />
          </div>
        )}
      </div>

      {/* Statement Document Sheet */}
      <div className="bg-white border border-borderline rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-borderline">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-forest">
              AwaazPay Statement
            </div>
            <h2 className="text-lg font-extrabold text-charcoal mt-0.5">
              {activeReportMeta.title}
            </h2>
            <div className="text-xs text-charcoal-muted">
              {user.businessName} · {startDate} to {endDate}
            </div>
          </div>
          <span className="text-[11px] font-semibold text-charcoal-muted">
            Consent gated
          </span>
        </div>

        {/* 5-Figure Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pb-4 border-b border-borderline text-xs">
          <div>
            <div className="text-charcoal-muted">Income</div>
            <div className="text-sm font-bold text-semantic-success tabular-nums mt-0.5">
              ₹{summary.income.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-charcoal-muted">Expenses</div>
            <div className="text-sm font-bold text-semantic-error tabular-nums mt-0.5">
              ₹{summary.expense.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-charcoal-muted">Net Profit</div>
            <div className="text-sm font-extrabold text-forest tabular-nums mt-0.5">
              ₹{summary.netProfit.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-charcoal-muted">Credit Due</div>
            <div className="text-sm font-bold text-semantic-warning tabular-nums mt-0.5">
              ₹{summary.creditOutstanding.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-charcoal-muted">Savings</div>
            <div className="text-sm font-bold text-charcoal tabular-nums mt-0.5">
              ₹{summary.savings.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Report Type Switcher */}
        <div className="flex items-center gap-4 border-b border-borderline overflow-x-auto scrollbar-hide">
          {REPORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setReportType(opt.id)}
              className={`pb-2 text-xs font-bold whitespace-nowrap border-b-2 transition ${
                reportType === opt.id
                  ? 'border-forest text-forest'
                  : 'border-transparent text-charcoal-muted hover:text-charcoal'
              }`}
            >
              {opt.title}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {reportType === 'customer_credit' ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderline text-[10px] uppercase text-charcoal-muted">
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Credit</th>
                  <th className="py-2 pr-3">Repaid</th>
                  <th className="py-2">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-semibold">{c.name}</td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      ₹{c.totalCredit.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 pr-3 text-semantic-success tabular-nums">
                      ₹{c.amountRepaid.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 font-bold text-semantic-warning tabular-nums">
                      ₹{c.outstandingBalance.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'trust_circle' ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderline text-[10px] uppercase text-charcoal-muted">
                  <th className="py-2 pr-3">Ref ID</th>
                  <th className="py-2 pr-3">Member</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {trustCircle.ledger.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{l.referenceId}</td>
                    <td className="py-2.5 pr-3 font-semibold">{l.memberName}</td>
                    <td className="py-2.5 pr-3 capitalize">{l.type.replace('_', ' ')}</td>
                    <td className="py-2.5 font-bold tabular-nums">
                      ₹{l.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-borderline text-[10px] uppercase text-charcoal-muted">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Description</th>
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
                      <td className="py-2.5 pr-3 text-charcoal-muted whitespace-nowrap">{t.date}</td>
                      <td className="py-2.5 pr-3 font-medium">{t.description}</td>
                      <td className="py-2.5 font-bold tabular-nums whitespace-nowrap">
                        ₹{t.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="border-l-2 border-forest pl-3.5 py-1 flex items-start gap-2 text-xs text-charcoal-muted">
        <ShieldCheck className="w-4 h-4 text-forest shrink-0 mt-0.5" />
        <span>
          <strong className="text-charcoal">Build Your Financial Identity:</strong> Self-recorded
          statements organize your history for documentation preparation. They do not guarantee
          credit scores or loan approval.
        </span>
      </div>

      <ConfirmationDialog
        isOpen={Boolean(consentModalAction)}
        onClose={() => setConsentModalAction(null)}
        title="Consent to Export"
        description={`Export ${activeReportMeta.title} (${startDate} to ${endDate}) as ${consentModalAction?.toUpperCase()} on your device.`}
        confirmLabel="Approve & Export"
        confirmDisabled={!consentChecked}
        onConfirm={handleConfirmExport}
      >
        <button
          type="button"
          onClick={() => setConsentChecked((c) => !c)}
          className="w-full flex items-start gap-3 p-3.5 rounded-xl border border-borderline bg-ivory text-left"
        >
          {consentChecked ? (
            <CheckSquare className="w-5 h-5 text-forest shrink-0 mt-0.5" />
          ) : (
            <Square className="w-5 h-5 text-charcoal-muted shrink-0 mt-0.5" />
          )}
          <span className="text-xs font-semibold text-charcoal">
            I explicitly approve exporting my selected AwaazPay financial history.
          </span>
        </button>
      </ConfirmationDialog>
    </div>
  );
};
