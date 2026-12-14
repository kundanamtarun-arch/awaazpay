import { Transaction } from '../types';
import { idbGetSyncQueue, idbSaveSyncQueue, SyncQueueItem } from './indexedDb';
import { upsertTransactionRemote } from './supabaseClient';

export async function enqueueTransactionSync(txId: string): Promise<SyncQueueItem[]> {
  const existing = await idbGetSyncQueue();
  // Deduplicate by txId to guarantee idempotent queue entries
  if (existing.some((item) => item.txId === txId)) {
    return existing;
  }
  const updated = [
    ...existing,
    { txId, queuedAt: new Date().toISOString(), attempts: 0 },
  ];
  await idbSaveSyncQueue(updated);
  return updated;
}

export async function syncPendingTransactions(
  transactions: Transaction[]
): Promise<{
  updatedTransactions: Transaction[];
  syncedCount: number;
  remainingQueueCount: number;
}> {
  const queue = await idbGetSyncQueue();
  const pendingIds = new Set<string>([
    ...queue.map((q) => q.txId),
    ...transactions.filter((t) => t.syncStatus !== 'synced').map((t) => t.id),
  ]);

  if (pendingIds.size === 0) {
    return {
      updatedTransactions: transactions,
      syncedCount: 0,
      remainingQueueCount: 0,
    };
  }

  const syncedIds = new Set<string>();
  const remainingQueue: SyncQueueItem[] = [];
  const now = new Date().toISOString();

  for (const txId of pendingIds) {
    const tx = transactions.find((t) => t.id === txId);
    if (!tx) continue;

    const result = await upsertTransactionRemote(tx);
    if (result.synced) {
      syncedIds.add(txId);
    } else {
      const prev = queue.find((q) => q.txId === txId);
      remainingQueue.push({
        txId,
        queuedAt: prev?.queuedAt ?? now,
        attempts: (prev?.attempts ?? 0) + 1,
      });
    }
  }

  await idbSaveSyncQueue(remainingQueue);

  const updatedTransactions = transactions.map((tx) =>
    syncedIds.has(tx.id)
      ? { ...tx, syncStatus: 'synced' as const, syncedAt: now }
      : tx
  );

  return {
    updatedTransactions,
    syncedCount: syncedIds.size,
    remainingQueueCount: remainingQueue.length,
  };
}
