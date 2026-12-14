import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Transaction } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'));
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    // Only anon key is ever used on the client; service_role must never appear in frontend code.
    cachedClient = createClient(supabaseUrl!, supabaseAnonKey!);
  }
  return cachedClient;
}

export async function upsertTransactionRemote(
  tx: Transaction
): Promise<{ synced: boolean; mode: 'supabase' | 'demo_local' }> {
  const client = getSupabaseClient();
  if (!client) {
    // Local demo sync simulation: idempotent by unique tx.id
    await new Promise((r) => setTimeout(r, 120));
    return { synced: true, mode: 'demo_local' };
  }

  try {
    const { error } = await client.from('transactions').upsert(
      {
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        category: tx.category,
        description: tx.description,
        date: tx.date,
        created_at: tx.createdAt,
        customer_id: tx.customerId ?? null,
        customer_name: tx.customerName ?? null,
        payment_status: tx.paymentStatus,
        source: tx.source,
      },
      { onConflict: 'id' }
    );

    if (error) {
      return { synced: false, mode: 'supabase' };
    }
    return { synced: true, mode: 'supabase' };
  } catch {
    return { synced: false, mode: 'supabase' };
  }
}
