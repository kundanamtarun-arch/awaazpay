export type LanguageCode = 'en' | 'te' | 'hi' | 'ta' | 'kn' | 'bn' | 'mr';

export type AppPage =
  | 'welcome'
  | 'login'
  | 'language'
  | 'dashboard'
  | 'voice'
  | 'transactions'
  | 'credit-book'
  | 'scanner'
  | 'insights'
  | 'trust-circle'
  | 'reports'
  | 'settings';

export type TransactionType = 'income' | 'expense' | 'credit' | 'repayment' | 'savings';

export type PaymentStatus = 'paid' | 'pending' | 'credit' | 'partial';

export type SyncStatus = 'synced' | 'offline_saved' | 'pending_sync';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  customerId?: string;
  customerName?: string;
  paymentStatus: PaymentStatus;
  source: 'voice' | 'manual' | 'scanner' | 'credit_book' | 'demo';
  language?: LanguageCode;
  syncStatus: SyncStatus;
  syncedAt?: string;
  receiptAttachment?: string;
}

export interface CustomerLedgerEntry {
  id: string;
  type: 'credit' | 'repayment';
  amount: number;
  description: string;
  date: string;
  createdAt: string;
  transactionId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  totalCredit: number;
  amountRepaid: number;
  outstandingBalance: number;
  lastTransactionDate: string;
  notes?: string;
  history: CustomerLedgerEntry[];
}

export interface TrustMember {
  id: string;
  name: string;
  role: 'President' | 'Treasurer' | 'Secretary' | 'Member';
  phoneMasked: string;
  totalSavings: number;
  monthsContributed: number;
  lastContributionDate: string;
  outstandingLoan: number;
  loanAmountOriginal: number;
  loanRepaid: number;
  loanPurpose?: string;
  repaymentStatus: 'on_track' | 'active_loan' | 'none';
}

export interface TrustLedgerEntry {
  id: string;
  referenceId: string;
  memberId: string;
  memberName: string;
  type: 'contribution' | 'loan_disbursal' | 'loan_repayment';
  amount: number;
  date: string;
  createdAt: string;
  purpose?: string;
  status: 'Verified (Demo)' | 'Approved (Demo)' | 'Pending Review' | 'Rejected (Demo)';
  verificationHash: string;
}

export interface TrustCircleLoanRequest {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  purpose: string;
  date: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  reasonNote?: string;
}

export interface TrustCircleData {
  groupId: string;
  groupName: string;
  monthlyContribution: number;
  totalGroupSavings: number;
  activeLoansCount: number;
  members: TrustMember[];
  ledger: TrustLedgerEntry[];
  loanRequests: TrustCircleLoanRequest[];
}

export interface UserProfile {
  name: string;
  businessName: string;
  businessType: string;
  location: string;
  phone: string;
  language: LanguageCode;
  isDemoUser: boolean;
  onboarded: boolean;
  loggedIn: boolean;
  monthlySavingsGoal: number;
}

export interface ReceiptScanResult {
  merchantName: string;
  totalAmount: number;
  date: string;
  category: string;
  items: { name: string; qty: string; price: number }[];
  isDemoExtraction: boolean;
  notes: string;
}

export interface FinancialInsight {
  id: string;
  title: string;
  message: string;
  severity: 'positive' | 'info' | 'warning';
  metric?: string;
  suggestion: string;
}

export interface GuidedDemoState {
  active: boolean;
  currentStep: number; // 1 to 7
  completedSteps: number[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
