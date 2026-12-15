import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppPage,
  Customer,
  GuidedDemoState,
  LanguageCode,
  ToastMessage,
  Transaction,
  TrustCircleData,
  UserProfile,
} from '../types';
import {
  createSeedCustomers,
  createSeedTransactions,
  createSeedTrustCircle,
  createSeedUser,
  formatLocalDate,
} from '../data/seedData';
import {
  idbClearAll,
  idbGetCustomers,
  idbGetSyncQueue,
  idbGetTransactions,
  idbGetTrustCircle,
  idbSaveCustomers,
  idbSaveTransactions,
  idbSaveTrustCircle,
} from '../services/indexedDb';
import {
  clearLocalStorageSession,
  isStorageInitialized,
  loadGuidedDemoState,
  loadLastSyncedAt,
  loadSimulatedOffline,
  loadUserProfile,
  markStorageInitialized,
  saveGuidedDemoState,
  saveLastSyncedAt,
  saveSimulatedOffline,
  saveUserProfile,
} from '../services/storage';
import { enqueueTransactionSync, syncPendingTransactions } from '../services/syncService';
import { isSupabaseConfigured } from '../services/supabaseClient';

interface AppContextValue {
  isLoading: boolean;
  currentPage: AppPage;
  navigate: (page: AppPage) => void;
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => void;
  setLanguage: (lang: LanguageCode) => void;
  transactions: Transaction[];
  customers: Customer[];
  trustCircle: TrustCircleData;
  isOnline: boolean;
  browserOnline: boolean;
  simulatedOffline: boolean;
  serverSyncConfigured: boolean;
  toggleSimulatedOffline: (offline?: boolean) => void;
  pendingSyncCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
  addTransaction: (
    input: Omit<Transaction, 'id' | 'createdAt' | 'syncStatus'> & {
      id?: string;
      forceOffline?: boolean;
    }
  ) => Promise<Transaction>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCustomer: (input: { name: string; phone: string; notes?: string }) => Promise<Customer>;
  recordCustomerEntry: (params: {
    customerId: string;
    type: 'credit' | 'repayment';
    amount: number;
    description: string;
    date?: string;
    source?: Transaction['source'];
  }) => Promise<void>;
  addTrustContribution: (memberId: string, amount: number, date?: string) => Promise<void>;
  addTrustLoanRequest: (memberId: string, amount: number, purpose: string) => Promise<void>;
  reviewTrustLoanRequest: (
    requestId: string,
    decision: 'Approved' | 'Rejected',
    reasonNote?: string
  ) => Promise<void>;
  recordTrustLoanRepayment: (memberId: string, amount: number) => Promise<void>;
  resetDemoData: () => Promise<void>;
  enterDemoDirectly: (startGuided?: boolean) => void;
  guidedDemo: GuidedDemoState;
  startGuidedDemo: () => void;
  setGuidedDemoStep: (step: number) => void;
  markDemoStepDone: (step: number) => void;
  stopGuidedDemo: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  metrics: {
    todayIncome: number;
    todayExpenses: number;
    todayProfit: number;
    totalOutstandingCredit: number;
    totalSavings: number;
  };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function generateHash(): string {
  const hex = Math.random().toString(16).slice(2, 10).toUpperCase();
  return `VRF-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserProfile>(() => loadUserProfile());
  const [currentPage, setCurrentPage] = useState<AppPage>(() =>
    loadUserProfile().loggedIn ? 'dashboard' : 'welcome'
  );
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [trustCircle, setTrustCircle] = useState<TrustCircleData>(() => createSeedTrustCircle());
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(() => loadSimulatedOffline());
  const [pendingQueueCount, setPendingQueueCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => loadLastSyncedAt());
  const [guidedDemo, setGuidedDemo] = useState<GuidedDemoState>(() => loadGuidedDemoState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isOnline = browserOnline && !simulatedOffline;
  const isOnlineRef = useRef(isOnline);
  isOnlineRef.current = isOnline;
  const syncLockRef = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  // Initialize IndexedDB & seed data once
  useEffect(() => {
    let active = true;
    async function init() {
      const initialized = isStorageInitialized();
      if (!initialized) {
        const seedTx = createSeedTransactions();
        const seedCust = createSeedCustomers();
        const seedTrust = createSeedTrustCircle();
        await Promise.all([
          idbSaveTransactions(seedTx),
          idbSaveCustomers(seedCust),
          idbSaveTrustCircle(seedTrust),
        ]);
        markStorageInitialized(true);
        const now = new Date().toISOString();
        saveLastSyncedAt(now);
        if (!active) return;
        setTransactions(seedTx);
        setCustomers(seedCust);
        setTrustCircle(seedTrust);
        setLastSyncedAt(now);
        setPendingQueueCount(0);
        setIsLoading(false);
        return;
      }

      const [storedTx, storedCust, storedTrust, queue] = await Promise.all([
        idbGetTransactions(),
        idbGetCustomers(),
        idbGetTrustCircle(),
        idbGetSyncQueue(),
      ]);

      if (!active) return;
      const finalTx = storedTx.length > 0 ? storedTx : createSeedTransactions();
      const finalCust = storedCust.length > 0 ? storedCust : createSeedCustomers();
      const finalTrust = storedTrust || createSeedTrustCircle();

      if (storedTx.length === 0) await idbSaveTransactions(finalTx);
      if (storedCust.length === 0) await idbSaveCustomers(finalCust);
      if (!storedTrust) await idbSaveTrustCircle(finalTrust);

      setTransactions(
        [...finalTx].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      );
      setCustomers(finalCust);
      setTrustCircle(finalTrust);
      setPendingQueueCount(
        Math.max(
          queue.length,
          finalTx.filter((t) => t.syncStatus !== 'synced').length
        )
      );
      setIsLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  // Listen to browser online/offline events
  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncNow = useCallback(async () => {
    if (!isOnlineRef.current) {
      pushToast({
        type: 'warning',
        title: 'Currently Offline',
        description: 'Transactions stay safely saved on your device until internet returns.',
      });
      return;
    }

    if (syncLockRef.current) return;
    syncLockRef.current = true;
    setIsSyncing(true);
    try {
      const result = await syncPendingTransactions(transactions);
      if (result.syncedCount > 0) {
        setTransactions(result.updatedTransactions);
        await idbSaveTransactions(result.updatedTransactions);
        const now = new Date().toISOString();
        setLastSyncedAt(now);
        saveLastSyncedAt(now);
        setPendingQueueCount(result.remainingQueueCount);
        pushToast({
          type: 'success',
          title: 'Your records are up to date.',
          description: isSupabaseConfigured()
            ? `${result.syncedCount} transaction${result.syncedCount > 1 ? 's' : ''} confirmed synced with server.`
            : `${result.syncedCount} transaction${result.syncedCount > 1 ? 's' : ''} verified in local device storage (Demo Sync Mode).`,
        });
      } else {
        setPendingQueueCount(0);
      }
    } finally {
      syncLockRef.current = false;
      setIsSyncing(false);
    }
  }, [transactions, pushToast]);

  // Auto-sync when connectivity returns
  useEffect(() => {
    const pending = transactions.filter((t) => t.syncStatus !== 'synced').length;
    setPendingQueueCount(pending);
    if (isOnline && pending > 0 && !isSyncing && !isLoading) {
      syncNow();
    }
  }, [isOnline, transactions, isLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const next = { ...prev, ...updates };
      saveUserProfile(next);
      return next;
    });
  }, []);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      updateUser({ language: lang });
      pushToast({
        type: 'success',
        title: 'Language Updated',
        description: 'Voice assistant & key labels updated to your selected language.',
      });
    },
    [updateUser, pushToast]
  );

  const toggleSimulatedOffline = useCallback(
    (offline?: boolean) => {
      setSimulatedOffline((prev) => {
        const next = typeof offline === 'boolean' ? offline : !prev;
        isOnlineRef.current = browserOnline && !next;
        saveSimulatedOffline(next);
        pushToast({
          type: next ? 'warning' : 'info',
          title: next ? 'Offline Mode Active' : 'Internet Reconnected',
          description: next
            ? 'New entries will be saved locally in IndexedDB and queued for sync.'
            : 'Connectivity restored. Checking pending local transactions...',
        });
        return next;
      });
    },
    [browserOnline, pushToast]
  );

  const markDemoStepDone = useCallback((step: number) => {
    setGuidedDemo((prev) => {
      if (!prev.active) return prev;
      const completed = prev.completedSteps.includes(step)
        ? prev.completedSteps
        : [...prev.completedSteps, step];
      const nextStep = Math.min(7, Math.max(prev.currentStep, step + 1));
      const updated = { ...prev, completedSteps: completed, currentStep: nextStep };
      saveGuidedDemoState(updated);
      return updated;
    });
  }, []);

  const startGuidedDemo = useCallback(() => {
    const state: GuidedDemoState = { active: true, currentStep: 1, completedSteps: [] };
    setGuidedDemo(state);
    saveGuidedDemoState(state);
    updateUser({ loggedIn: true, onboarded: true, isDemoUser: true });
    navigate('voice');
    pushToast({
      type: 'info',
      title: 'Live Guided Demo Started',
      description: 'Follow Steps 1–7 in the top demo bar to explore the full AwaazPay journey.',
    });
  }, [navigate, pushToast, updateUser]);

  const setGuidedDemoStep = useCallback((step: number) => {
    setGuidedDemo((prev) => {
      const updated = { ...prev, currentStep: step };
      saveGuidedDemoState(updated);
      return updated;
    });
  }, []);

  const stopGuidedDemo = useCallback(() => {
    const updated: GuidedDemoState = { active: false, currentStep: 1, completedSteps: [] };
    setGuidedDemo(updated);
    saveGuidedDemoState(updated);
  }, []);

  const enterDemoDirectly = useCallback(
    (startGuided = false) => {
      updateUser({ loggedIn: true, onboarded: true, isDemoUser: true });
      if (startGuided) {
        startGuidedDemo();
      } else {
        navigate('dashboard');
      }
    },
    [navigate, startGuidedDemo, updateUser]
  );

  const applyCustomerCreditOrRepayment = useCallback(
    async (
      tx: Transaction,
      currentCustomers: Customer[]
    ): Promise<Customer[]> => {
      if (tx.type !== 'credit' && tx.type !== 'repayment') {
        return currentCustomers;
      }
      const targetName = (tx.customerName || 'Walk-in Customer').trim();
      const idx = currentCustomers.findIndex(
        (c) =>
          c.id === tx.customerId ||
          c.name.toLowerCase() === targetName.toLowerCase() ||
          c.name.toLowerCase().startsWith(targetName.toLowerCase())
      );

      const entry = {
        id: generateId('ch'),
        type: tx.type as 'credit' | 'repayment',
        amount: tx.amount,
        description: tx.description,
        date: tx.date,
        createdAt: tx.createdAt,
        transactionId: tx.id,
      };

      let updated: Customer[];
      if (idx >= 0) {
        updated = currentCustomers.map((c, i) => {
          if (i !== idx) return c;
          const totalCredit = tx.type === 'credit' ? c.totalCredit + tx.amount : c.totalCredit;
          const amountRepaid =
            tx.type === 'repayment' ? c.amountRepaid + tx.amount : c.amountRepaid;
          return {
            ...c,
            totalCredit,
            amountRepaid,
            outstandingBalance: Math.max(0, totalCredit - amountRepaid),
            lastTransactionDate: tx.date,
            history: [entry, ...c.history],
          };
        });
      } else {
        const totalCredit = tx.type === 'credit' ? tx.amount : 0;
        const amountRepaid = tx.type === 'repayment' ? tx.amount : 0;
        const newCustomer: Customer = {
          id: tx.customerId || generateId('cust'),
          name: targetName,
          phone: '+91 90000 00000',
          totalCredit,
          amountRepaid,
          outstandingBalance: Math.max(0, totalCredit - amountRepaid),
          lastTransactionDate: tx.date,
          history: [entry],
        };
        updated = [newCustomer, ...currentCustomers];
      }

      setCustomers(updated);
      await idbSaveCustomers(updated);
      return updated;
    },
    []
  );

  const addTransaction = useCallback(
    async (
      input: Omit<Transaction, 'id' | 'createdAt' | 'syncStatus'> & {
        id?: string;
        forceOffline?: boolean;
      }
    ): Promise<Transaction> => {
      const now = new Date().toISOString();
      const { forceOffline, ...txData } = input;
      const txId = txData.id || generateId('tx');

      // Prevent duplicate IDs
      if (transactions.some((t) => t.id === txId)) {
        return transactions.find((t) => t.id === txId)!;
      }

      const effectiveOnline = forceOffline ? false : isOnlineRef.current;
      const initialStatus = effectiveOnline ? 'synced' : 'offline_saved';
      const newTx: Transaction = {
        ...txData,
        id: txId,
        createdAt: now,
        syncStatus: initialStatus,
        syncedAt: effectiveOnline ? now : undefined,
      };

      const updatedTx = [newTx, ...transactions];
      setTransactions(updatedTx);
      await idbSaveTransactions(updatedTx);

      if (!effectiveOnline) {
        await enqueueTransactionSync(newTx.id);
        setPendingQueueCount((c) => c + 1);
      } else {
        saveLastSyncedAt(now);
        setLastSyncedAt(now);
      }

      if (newTx.type === 'credit' || newTx.type === 'repayment') {
        await applyCustomerCreditOrRepayment(newTx, customers);
      }

      // Guided Demo auto-progression
      if (guidedDemo.active) {
        if (guidedDemo.currentStep === 1 && newTx.type === 'income') {
          markDemoStepDone(1);
        } else if (guidedDemo.currentStep === 2 && newTx.type === 'expense') {
          markDemoStepDone(2);
        } else if (guidedDemo.currentStep === 3 && newTx.type === 'credit') {
          markDemoStepDone(3);
        } else if (guidedDemo.currentStep === 4 && !effectiveOnline && newTx.type === 'expense') {
          markDemoStepDone(4);
        }
      }

      pushToast({
        type: effectiveOnline ? 'success' : 'warning',
        title: effectiveOnline ? 'Transaction Saved & Synced' : 'Saved Offline on Device',
        description: `${newTx.description} — ₹${newTx.amount.toLocaleString('en-IN')}`,
      });

      return newTx;
    },
    [
      transactions,
      customers,
      applyCustomerCreditOrRepayment,
      guidedDemo,
      markDemoStepDone,
      pushToast,
    ]
  );

  const updateTransaction = useCallback(
    async (id: string, updates: Partial<Transaction>) => {
      const existing = transactions.find((t) => t.id === id);
      const effectiveOnline = isOnlineRef.current;
      const updated = transactions.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              syncStatus: effectiveOnline ? ('synced' as const) : ('pending_sync' as const),
            }
          : t
      );
      setTransactions(updated);
      await idbSaveTransactions(updated);
      if (!effectiveOnline) {
        await enqueueTransactionSync(id);
      }

      // Reconcile linked customer ledger balance if amount/type/description changed
      if (existing && (existing.type === 'credit' || existing.type === 'repayment')) {
        const updatedTx = updated.find((t) => t.id === id);
        if (updatedTx) {
          const updatedCustomers = customers.map((c) => {
            const hasEntry = c.history.some((h) => h.transactionId === id);
            if (!hasEntry) return c;
            const keepAsCreditEntry =
              updatedTx.type === 'credit' || updatedTx.type === 'repayment';
            const nextHistory = keepAsCreditEntry
              ? c.history.map((h) =>
                  h.transactionId === id
                    ? {
                        ...h,
                        amount: updatedTx.amount,
                        description: updatedTx.description,
                        date: updatedTx.date,
                        type: updatedTx.type as 'credit' | 'repayment',
                      }
                    : h
                )
              : c.history.filter((h) => h.transactionId !== id);
            const totalCredit = nextHistory
              .filter((h) => h.type === 'credit')
              .reduce((s, h) => s + h.amount, 0);
            const amountRepaid = nextHistory
              .filter((h) => h.type === 'repayment')
              .reduce((s, h) => s + h.amount, 0);
            return {
              ...c,
              totalCredit,
              amountRepaid,
              outstandingBalance: Math.max(0, totalCredit - amountRepaid),
              history: nextHistory,
            };
          });
          setCustomers(updatedCustomers);
          await idbSaveCustomers(updatedCustomers);
        }
      }

      pushToast({
        type: 'success',
        title: 'Transaction Updated',
        description: 'Dashboard figures recalculated automatically.',
      });
    },
    [transactions, customers, pushToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const target = transactions.find((t) => t.id === id);
      const updated = transactions.filter((t) => t.id !== id);
      setTransactions(updated);
      await idbSaveTransactions(updated);

      // Keep customer ledger mathematically consistent if deleting a linked credit/repayment
      if (target && (target.type === 'credit' || target.type === 'repayment')) {
        const updatedCust = customers.map((c) => {
          const hasEntry = c.history.some((h) => h.transactionId === id);
          if (!hasEntry) return c;
          const remainingHistory = c.history.filter((h) => h.transactionId !== id);
          const totalCredit =
            target.type === 'credit' ? Math.max(0, c.totalCredit - target.amount) : c.totalCredit;
          const amountRepaid =
            target.type === 'repayment' ? Math.max(0, c.amountRepaid - target.amount) : c.amountRepaid;
          return {
            ...c,
            totalCredit,
            amountRepaid,
            outstandingBalance: Math.max(0, totalCredit - amountRepaid),
            history: remainingHistory,
          };
        });
        setCustomers(updatedCust);
        await idbSaveCustomers(updatedCust);
      }

      pushToast({
        type: 'info',
        title: 'Transaction Deleted',
        description: 'Ledger and dashboard totals updated.',
      });
    },
    [transactions, customers, pushToast]
  );

  const addCustomer = useCallback(
    async (input: { name: string; phone: string; notes?: string }): Promise<Customer> => {
      const newCust: Customer = {
        id: generateId('cust'),
        name: input.name.trim(),
        phone: input.phone.trim() || '+91 90000 00000',
        totalCredit: 0,
        amountRepaid: 0,
        outstandingBalance: 0,
        lastTransactionDate: formatLocalDate(0),
        notes: input.notes?.trim(),
        history: [],
      };
      const updated = [newCust, ...customers];
      setCustomers(updated);
      await idbSaveCustomers(updated);
      pushToast({
        type: 'success',
        title: 'Customer Added',
        description: `${newCust.name} added to your Digital Bahi Khata.`,
      });
      return newCust;
    },
    [customers, pushToast]
  );

  const recordCustomerEntry = useCallback(
    async (params: {
      customerId: string;
      type: 'credit' | 'repayment';
      amount: number;
      description: string;
      date?: string;
      source?: Transaction['source'];
    }) => {
      const customer = customers.find((c) => c.id === params.customerId);
      if (!customer) return;

      await addTransaction({
        type: params.type,
        amount: params.amount,
        category: params.type === 'credit' ? 'Customer Credit' : 'Credit Repayment',
        description: params.description,
        date: params.date || formatLocalDate(0),
        customerId: customer.id,
        customerName: customer.name,
        paymentStatus: params.type === 'credit' ? 'credit' : 'paid',
        source: params.source || 'credit_book',
      });
    },
    [customers, addTransaction]
  );

  const addTrustContribution = useCallback(
    async (memberId: string, amount: number, date = formatLocalDate(0)) => {
      const member = trustCircle.members.find((m) => m.id === memberId);
      if (!member) return;

      const refNum = Math.floor(8042 + Math.random() * 900);
      const newEntry = {
        id: generateId('tl'),
        referenceId: `SAKHI-2026-${refNum}`,
        memberId: member.id,
        memberName: member.name,
        type: 'contribution' as const,
        amount,
        date,
        createdAt: new Date().toISOString(),
        purpose: `Group savings contribution`,
        status: 'Verified (Demo)' as const,
        verificationHash: generateHash(),
      };

      const updated: TrustCircleData = {
        ...trustCircle,
        totalGroupSavings: trustCircle.totalGroupSavings + amount,
        members: trustCircle.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                totalSavings: m.totalSavings + amount,
                monthsContributed: m.monthsContributed + 1,
                lastContributionDate: date,
              }
            : m
        ),
        ledger: [newEntry, ...trustCircle.ledger],
      };

      setTrustCircle(updated);
      await idbSaveTrustCircle(updated);
      if (guidedDemo.active && guidedDemo.currentStep === 5) {
        markDemoStepDone(5);
      }
      pushToast({
        type: 'success',
        title: 'Contribution Recorded',
        description: `${member.name} contributed ₹${amount.toLocaleString('en-IN')} (${newEntry.referenceId}).`,
      });
    },
    [trustCircle, guidedDemo, markDemoStepDone, pushToast]
  );

  const addTrustLoanRequest = useCallback(
    async (memberId: string, amount: number, purpose: string) => {
      const member = trustCircle.members.find((m) => m.id === memberId);
      if (!member) return;
      const today = formatLocalDate(0);
      const refNum = Math.floor(8050 + Math.random() * 900);

      const loanReq = {
        id: generateId('lr'),
        memberId: member.id,
        memberName: member.name,
        amount,
        purpose,
        date: today,
        status: 'Pending' as const,
      };

      const ledgerEntry = {
        id: generateId('tl'),
        referenceId: `SAKHI-2026-${refNum}`,
        memberId: member.id,
        memberName: member.name,
        type: 'loan_disbursal' as const,
        amount,
        date: today,
        createdAt: new Date().toISOString(),
        purpose,
        status: 'Pending Review' as const,
        verificationHash: generateHash(),
      };

      const updated: TrustCircleData = {
        ...trustCircle,
        loanRequests: [loanReq, ...trustCircle.loanRequests],
        ledger: [ledgerEntry, ...trustCircle.ledger],
      };

      setTrustCircle(updated);
      await idbSaveTrustCircle(updated);
      pushToast({
        type: 'info',
        title: 'Loan Request Submitted',
        description: `₹${amount.toLocaleString('en-IN')} request for ${member.name} is pending group approval.`,
      });
    },
    [trustCircle, pushToast]
  );

  const reviewTrustLoanRequest = useCallback(
    async (requestId: string, decision: 'Approved' | 'Rejected', reasonNote?: string) => {
      const req = trustCircle.loanRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'Pending') return;
      const today = formatLocalDate(0);
      const refNum = Math.floor(8070 + Math.random() * 900);

      const updatedRequests = trustCircle.loanRequests.map((r) =>
        r.id === requestId ? { ...r, status: decision, reasonNote } : r
      );

      let updatedMembers = trustCircle.members;
      if (decision === 'Approved') {
        updatedMembers = trustCircle.members.map((m) =>
          m.id === req.memberId
            ? {
                ...m,
                outstandingLoan: m.outstandingLoan + req.amount,
                loanAmountOriginal: m.loanAmountOriginal + req.amount,
                loanPurpose: req.purpose,
                repaymentStatus: 'active_loan' as const,
              }
            : m
        );
      }

      const ledgerEntry = {
        id: generateId('tl'),
        referenceId: `SAKHI-2026-${refNum}`,
        memberId: req.memberId,
        memberName: req.memberName,
        type: 'loan_disbursal' as const,
        amount: req.amount,
        date: today,
        createdAt: new Date().toISOString(),
        purpose: req.purpose,
        status: decision === 'Approved' ? ('Approved (Demo)' as const) : ('Rejected (Demo)' as const),
        verificationHash: generateHash(),
      };

      const activeLoansCount = updatedMembers.filter((m) => m.outstandingLoan > 0).length;
      const updated: TrustCircleData = {
        ...trustCircle,
        activeLoansCount,
        members: updatedMembers,
        loanRequests: updatedRequests,
        ledger: [ledgerEntry, ...trustCircle.ledger],
      };

      setTrustCircle(updated);
      await idbSaveTrustCircle(updated);
      pushToast({
        type: decision === 'Approved' ? 'success' : 'warning',
        title: `Loan Request ${decision}`,
        description: `${req.memberName} — ₹${req.amount.toLocaleString('en-IN')}`,
      });
    },
    [trustCircle, pushToast]
  );

  const recordTrustLoanRepayment = useCallback(
    async (memberId: string, amount: number) => {
      const member = trustCircle.members.find((m) => m.id === memberId);
      if (!member || member.outstandingLoan <= 0) return;
      const repayAmount = Math.min(amount, member.outstandingLoan);
      const today = formatLocalDate(0);
      const refNum = Math.floor(8060 + Math.random() * 900);

      const ledgerEntry = {
        id: generateId('tl'),
        referenceId: `SAKHI-2026-${refNum}`,
        memberId: member.id,
        memberName: member.name,
        type: 'loan_repayment' as const,
        amount: repayAmount,
        date: today,
        createdAt: new Date().toISOString(),
        purpose: 'Community loan repayment',
        status: 'Verified (Demo)' as const,
        verificationHash: generateHash(),
      };

      const updatedMembers = trustCircle.members.map((m) => {
        if (m.id !== memberId) return m;
        const remaining = Math.max(0, m.outstandingLoan - repayAmount);
        return {
          ...m,
          outstandingLoan: remaining,
          loanRepaid: m.loanRepaid + repayAmount,
          repaymentStatus: remaining === 0 ? ('none' as const) : ('on_track' as const),
        };
      });

      const activeLoansCount = updatedMembers.filter((m) => m.outstandingLoan > 0).length;

      const updated: TrustCircleData = {
        ...trustCircle,
        activeLoansCount,
        members: updatedMembers,
        ledger: [ledgerEntry, ...trustCircle.ledger],
      };

      setTrustCircle(updated);
      await idbSaveTrustCircle(updated);
      if (guidedDemo.active && guidedDemo.currentStep === 5) {
        markDemoStepDone(5);
      }
      pushToast({
        type: 'success',
        title: 'Loan Repayment Verified',
        description: `${member.name} repaid ₹${repayAmount.toLocaleString('en-IN')}.`,
      });
    },
    [trustCircle, guidedDemo, markDemoStepDone, pushToast]
  );

  const resetDemoData = useCallback(async () => {
    await idbClearAll();
    clearLocalStorageSession();

    const freshUser = { ...createSeedUser(), loggedIn: true, onboarded: true };
    const seedTx = createSeedTransactions();
    const seedCust = createSeedCustomers();
    const seedTrust = createSeedTrustCircle();

    await Promise.all([
      idbSaveTransactions(seedTx),
      idbSaveCustomers(seedCust),
      idbSaveTrustCircle(seedTrust),
    ]);
    markStorageInitialized(true);
    saveUserProfile(freshUser);
    saveSimulatedOffline(false);
    const now = new Date().toISOString();
    saveLastSyncedAt(now);

    setUser(freshUser);
    setTransactions(seedTx);
    setCustomers(seedCust);
    setTrustCircle(seedTrust);
    setSimulatedOffline(false);
    setPendingQueueCount(0);
    setLastSyncedAt(now);
    setGuidedDemo({ active: false, currentStep: 1, completedSteps: [] });

    pushToast({
      type: 'success',
      title: 'Demo Data Reset',
      description: 'Restored Lakshmi Fresh Vegetables & Sakhi Women’s Savings Circle defaults.',
    });
  }, [pushToast]);

  const metrics = useMemo(() => {
    const today = formatLocalDate(0);
    const todayIncome = transactions
      .filter((t) => t.date === today && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const todayExpenses = transactions
      .filter((t) => t.date === today && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const todayProfit = todayIncome - todayExpenses;
    const totalOutstandingCredit = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);
    const totalSavings = transactions
      .filter((t) => t.type === 'savings')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      todayIncome,
      todayExpenses,
      todayProfit,
      totalOutstandingCredit,
      totalSavings,
    };
  }, [transactions, customers]);

  const value: AppContextValue = {
    isLoading,
    currentPage,
    navigate,
    user,
    updateUser,
    setLanguage,
    transactions,
    customers,
    trustCircle,
    isOnline,
    browserOnline,
    simulatedOffline,
    serverSyncConfigured: isSupabaseConfigured(),
    toggleSimulatedOffline,
    pendingSyncCount: pendingQueueCount,
    isSyncing,
    lastSyncedAt,
    syncNow,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCustomer,
    recordCustomerEntry,
    addTrustContribution,
    addTrustLoanRequest,
    reviewTrustLoanRequest,
    recordTrustLoanRepayment,
    resetDemoData,
    enterDemoDirectly,
    guidedDemo,
    startGuidedDemo,
    setGuidedDemoStep,
    markDemoStepDone,
    stopGuidedDemo,
    toasts,
    pushToast,
    dismissToast,
    metrics,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
