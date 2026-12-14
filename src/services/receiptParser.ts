import { ReceiptScanResult } from '../types';
import { formatLocalDate } from '../data/seedData';

export const SAMPLE_RECEIPT_PRESETS: Record<string, ReceiptScanResult> = {
  mandi: {
    merchantName: 'Rythu Wholesale Mandi — Stall #14',
    totalAmount: 450,
    date: formatLocalDate(0),
    category: 'Stock Purchase',
    items: [
      { name: 'Fresh Tomatoes (10 kg)', qty: '10 kg', price: 220 },
      { name: 'Red Onions (5 kg)', qty: '5 kg', price: 140 },
      { name: 'Green Chillies & Coriander', qty: '2 kg', price: 90 },
    ],
    isDemoExtraction: true,
    notes:
      'Demo extraction mode: No external OCR API key is configured. Showing editable sample mandi bill extraction.',
  },
  packaging: {
    merchantName: 'Sri Sai Packaging & Traders',
    totalAmount: 180,
    date: formatLocalDate(0),
    category: 'Packaging',
    items: [
      { name: 'Eco Paper Carry Bags (100 pcs)', qty: '1 pack', price: 130 },
      { name: 'Jute Twine Roll', qty: '2 rolls', price: 50 },
    ],
    isDemoExtraction: true,
    notes:
      'Demo extraction mode: No external OCR API key is configured. Showing editable sample packaging bill extraction.',
  },
};

export function createDemoReceiptExtraction(fileName?: string): ReceiptScanResult {
  const lower = (fileName || '').toLowerCase();
  if (lower.includes('pack') || lower.includes('bag')) {
    return { ...SAMPLE_RECEIPT_PRESETS.packaging, items: [...SAMPLE_RECEIPT_PRESETS.packaging.items] };
  }
  return {
    ...SAMPLE_RECEIPT_PRESETS.mandi,
    items: [...SAMPLE_RECEIPT_PRESETS.mandi.items],
    notes: fileName
      ? `Demo extraction mode for "${fileName}": External OCR service is not connected, so structured sample fields are prefilled for you to review and edit before saving.`
      : SAMPLE_RECEIPT_PRESETS.mandi.notes,
  };
}
