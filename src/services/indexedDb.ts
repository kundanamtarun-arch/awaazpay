import { Customer, Transaction, TrustCircleData } from '../types';

const DB_NAME = 'awaazpay_offline_db';
const DB_VERSION = 1;

const STORES = {
  TRANSACTIONS: 'transactions',
  CUSTOMERS: 'customers',
  META: 'meta',
  SYNC_QUEUE: 'sync_queue',
} as const;

export interface SyncQueueItem {
  txId: string;
  queuedAt: string;
  attempts: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported in this browser'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.TRANSACTIONS)) {
        db.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.CUSTOMERS)) {
        db.createObjectStore(STORES.CUSTOMERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'txId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function replaceStoreItems<T>(storeName: string, items: T[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function idbGetTransactions(): Promise<Transaction[]> {
  try {
    return await getAllFromStore<Transaction>(STORES.TRANSACTIONS);
  } catch {
    return [];
  }
}

export async function idbSaveTransactions(transactions: Transaction[]): Promise<void> {
  try {
    await replaceStoreItems(STORES.TRANSACTIONS, transactions);
  } catch {
    // Fallback handled by LocalStorage mirror if IndexedDB unavailable
  }
}

export async function idbUpsertTransaction(transaction: Transaction): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORES.TRANSACTIONS, 'readwrite');
      tx.objectStore(STORES.TRANSACTIONS).put(transaction);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // No-op fallback
  }
}

export async function idbGetCustomers(): Promise<Customer[]> {
  try {
    return await getAllFromStore<Customer>(STORES.CUSTOMERS);
  } catch {
    return [];
  }
}

export async function idbSaveCustomers(customers: Customer[]): Promise<void> {
  try {
    await replaceStoreItems(STORES.CUSTOMERS, customers);
  } catch {
    // No-op fallback
  }
}

export async function idbGetTrustCircle(): Promise<TrustCircleData | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.META, 'readonly');
      const req = tx.objectStore(STORES.META).get('trust_circle');
      req.onsuccess = () => resolve(req.result ? (req.result.value as TrustCircleData) : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function idbSaveTrustCircle(data: TrustCircleData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORES.META, 'readwrite');
      tx.objectStore(STORES.META).put({ key: 'trust_circle', value: data });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // No-op fallback
  }
}

export async function idbGetSyncQueue(): Promise<SyncQueueItem[]> {
  try {
    return await getAllFromStore<SyncQueueItem>(STORES.SYNC_QUEUE);
  } catch {
    return [];
  }
}

export async function idbSaveSyncQueue(items: SyncQueueItem[]): Promise<void> {
  try {
    await replaceStoreItems(STORES.SYNC_QUEUE, items);
  } catch {
    // No-op fallback
  }
}

export async function idbClearAll(): Promise<void> {
  try {
    const db = await openDB();
    await Promise.all(
      Object.values(STORES).map(
        (storeName) =>
          new Promise<void>((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          })
      )
    );
  } catch {
    // Ignore
  }
}
