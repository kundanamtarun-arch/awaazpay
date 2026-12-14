import { Customer, Transaction, TrustCircleData, UserProfile } from '../types';

export type ReportType =
  | 'daily_sales'
  | 'weekly_income_expense'
  | 'monthly_pnl'
  | 'customer_credit'
  | 'savings'
  | 'trust_circle';

function escapeCsv(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportReportCsv(params: {
  reportType: ReportType;
  user: UserProfile;
  transactions: Transaction[];
  customers: Customer[];
  trustCircle: TrustCircleData;
  startDate: string;
  endDate: string;
}): void {
  const { reportType, user, transactions, customers, trustCircle, startDate, endDate } = params;
  const filteredTx = transactions.filter((t) => t.date >= startDate && t.date <= endDate);

  let rows: string[][] = [];
  let filename = `awaazpay-${reportType}-${startDate}-to-${endDate}.csv`;

  if (reportType === 'customer_credit') {
    rows = [
      ['Customer Name', 'Phone', 'Total Credit (INR)', 'Amount Repaid (INR)', 'Outstanding Balance (INR)', 'Last Transaction Date'],
      ...customers.map((c) => [
        c.name,
        c.phone,
        String(c.totalCredit),
        String(c.amountRepaid),
        String(c.outstandingBalance),
        c.lastTransactionDate,
      ]),
    ];
  } else if (reportType === 'trust_circle') {
    rows = [
      ['Reference ID', 'Member Name', 'Type', 'Amount (INR)', 'Date', 'Status', 'Verification Hash'],
      ...trustCircle.ledger.map((l) => [
        l.referenceId,
        l.memberName,
        l.type,
        String(l.amount),
        l.date,
        l.status,
        l.verificationHash,
      ]),
    ];
  } else {
    const subset =
      reportType === 'daily_sales'
        ? filteredTx.filter((t) => t.type === 'income')
        : reportType === 'savings'
          ? filteredTx.filter((t) => t.type === 'savings')
          : filteredTx;

    rows = [
      ['Transaction ID', 'Date', 'Type', 'Category', 'Description', 'Amount (INR)', 'Customer', 'Payment Status', 'Sync Status'],
      ...subset.map((t) => [
        t.id,
        t.date,
        t.type,
        t.category,
        t.description,
        String(t.amount),
        t.customerName || '-',
        t.paymentStatus,
        t.syncStatus,
      ]),
    ];
  }

  const headerMeta = [
    [`AwaazPay Consent-Based Financial Record — ${user.businessName}`],
    [`Owner: ${user.name} | Location: ${user.location} | Period: ${startDate} to ${endDate}`],
    ['Note: Self-recorded business ledger for documentation only; does not guarantee credit approval.'],
    [],
  ];

  const csvContent = [...headerMeta, ...rows]
    .map((r) => r.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generatePdfReportWindow(params: {
  title: string;
  user: UserProfile;
  startDate: string;
  endDate: string;
  summaryRows: { label: string; value: string }[];
  tableHeaders: string[];
  tableRows: string[][];
}): void {
  const { title, user, startDate, endDate, summaryRows, tableHeaders, tableRows } = params;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>AwaazPay Report — ${title}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #202923; padding: 32px; max-width: 860px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #145C42; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { color: #145C42; font-size: 24px; font-weight: 800; }
    .tag { font-size: 12px; color: #5A675E; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #E2E7DC; border-radius: 10px; padding: 12px 16px; background: #F7F8F3; }
    .card-label { font-size: 12px; color: #5A675E; }
    .card-value { font-size: 18px; font-weight: 700; color: #145C42; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th { text-align: left; background: #145C42; color: #fff; padding: 10px 12px; }
    td { border-bottom: 1px solid #E2E7DC; padding: 9px 12px; }
    .disclaimer { margin-top: 28px; padding: 12px; border-radius: 8px; background: #FDF6DC; font-size: 12px; color: #5A675E; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">AwaazPay</div>
      <div class="tag">Your Voice. Your Money. Your Trust.</div>
    </div>
    <div style="text-align:right">
      <strong>${title}</strong><br/>
      <span class="tag">${user.businessName} (${user.name})</span><br/>
      <span class="tag">${user.location} · ${startDate} to ${endDate}</span>
    </div>
  </div>
  <div class="grid">
    ${summaryRows
      .map(
        (s) => `<div class="card"><div class="card-label">${s.label}</div><div class="card-value">${s.value}</div></div>`
      )
      .join('')}
  </div>
  <table>
    <thead><tr>${tableHeaders.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>
      ${tableRows.map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
    </tbody>
  </table>
  <div class="disclaimer">
    <strong>Consent-Based Self-Recorded Financial Summary:</strong> Generated by ${user.name} on ${new Date().toLocaleDateString('en-IN')}. This document organizes merchant-entered records for personal bookkeeping and documentation preparation. It does not represent an official bank statement or guarantee credit scores or loan approval.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=900,height=720');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
  } else {
    // Fallback download if popup blocked
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `awaazpay-${title.toLowerCase().replace(/\s+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
