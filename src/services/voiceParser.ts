import { LanguageCode, PaymentStatus, TransactionType } from '../types';
import { formatLocalDate } from '../data/seedData';
import { getLanguageConfig } from '../data/languages';

export interface ParsedVoiceTransaction {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  customerName?: string;
  date: string;
  paymentStatus: PaymentStatus;
  confidenceLabel: string;
  rawText: string;
  language: LanguageCode;
}

const KNOWN_NAMES = ['ramesh', 'sita', 'lakshmi', 'ravi', 'padma', 'kavitha', 'anitha', 'sujatha'];

const TELUGU_NAME_MAP: Record<string, string> = {
  'రమేష్': 'Ramesh',
  'సీత': 'Sita',
  'లక్ష్మి': 'Lakshmi',
  'రవి': 'Ravi',
  'పద్మ': 'Padma',
  'కవిత': 'Kavitha',
};

function extractAmount(text: string): number {
  const cleaned = text.replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d{1,2})?)/);
  if (!match) return 0;
  return Math.round(Number(match[1]));
}

function extractCustomerName(text: string): string | undefined {
  for (const [teName, enName] of Object.entries(TELUGU_NAME_MAP)) {
    if (text.includes(teName)) return enName;
  }

  const lower = text.toLowerCase();
  for (const name of KNOWN_NAMES) {
    const regex = new RegExp(`\\b${name}\\b`, 'i');
    if (regex.test(lower)) {
      return name.charAt(0).toUpperCase() + name.slice(1);
    }
  }

  // Try matching "<Name> bought" / "<Name> repaid" / "to <Name>" / "from <Name>"
  const patterns = [
    /\b([A-Z][a-z]{2,18})\s+(?:bought|took|repaid|paid|gave|returned)\b/,
    /\b(?:credit to|udhar to|from|to)\s+([A-Z][a-z]{2,18})\b/i,
    /\b([A-Za-z]{3,18})\s+ne\s+/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m && m[1]) {
      const candidate = m[1];
      if (!['Today', 'Yesterday', 'Aaj', 'This', 'That'].includes(candidate)) {
        return candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }
  return undefined;
}

function detectDate(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('yesterday') || lower.includes('kal') || text.includes('నిన్న')) {
    return formatLocalDate(1);
  }
  return formatLocalDate(0);
}

export function parseVoiceInput(
  rawText: string,
  language: LanguageCode = 'en'
): ParsedVoiceTransaction {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const amount = extractAmount(text);
  const customerName = extractCustomerName(text);
  const date = detectDate(text);

  // Detect repayment first
  const isRepayment =
    lower.includes('repaid') ||
    lower.includes('repayment') ||
    lower.includes('returned') ||
    lower.includes('wapas') ||
    lower.includes('paid back') ||
    lower.includes('settled') ||
    text.includes('తిరిగి ఇచ్చాడు') ||
    text.includes('తిరిగి') ||
    text.includes('చెల్లించ') ||
    text.includes('वापस');

  if (isRepayment) {
    return {
      type: 'repayment',
      amount: amount || 200,
      category: 'Credit Repayment',
      description: customerName
        ? `Customer repayment from ${customerName}`
        : 'Customer credit repayment received',
      customerName: customerName || 'Ramesh',
      date,
      paymentStatus: 'paid',
      confidenceLabel: 'Rule-based Parser (Repayment Match)',
      rawText: text,
      language,
    };
  }

  // Detect customer credit (udhar / credit / baki)
  const isCredit =
    lower.includes('credit') ||
    lower.includes('udhar') ||
    lower.includes('baki') ||
    lower.includes('later') ||
    lower.includes('loan') ||
    text.includes('అప్పు') ||
    text.includes('బాకీ') ||
    text.includes('उधार');

  if (isCredit) {
    return {
      type: 'credit',
      amount: amount || 500,
      category: 'Customer Credit',
      description: customerName
        ? `Goods on credit to ${customerName}`
        : 'Customer credit entry',
      customerName: customerName || 'Ramesh',
      date,
      paymentStatus: 'credit',
      confidenceLabel: 'Rule-based Parser (Credit Ledger Match)',
      rawText: text,
      language,
    };
  }

  // Detect savings
  const isSavings =
    lower.includes('saved') ||
    lower.includes('saving') ||
    lower.includes('chit') ||
    lower.includes('sakhi') ||
    text.includes('పొదుపు') ||
    text.includes('बचत');

  if (isSavings) {
    return {
      type: 'savings',
      amount: amount || 500,
      category: 'Savings',
      description: 'Savings deposit recorded via voice',
      date,
      paymentStatus: 'paid',
      confidenceLabel: 'Rule-based Parser (Savings Match)',
      rawText: text,
      language,
    };
  }

  // Detect expense
  const isExpense =
    lower.includes('spent') ||
    lower.includes('spend') ||
    lower.includes('bought') ||
    lower.includes('buying') ||
    lower.includes('purchase') ||
    lower.includes('paid') ||
    lower.includes('kharch') ||
    lower.includes('kharid') ||
    lower.includes('transport') ||
    lower.includes('auto') ||
    lower.includes('packaging') ||
    lower.includes('bags') ||
    text.includes('ఖర్చు') ||
    text.includes('కొనడానికి') ||
    text.includes('కొన్నాను') ||
    text.includes('खर्च');

  if (isExpense) {
    let category = 'General Expense';
    let description = 'Business expense';
    if (
      lower.includes('vegetable') ||
      lower.includes('sabzi') ||
      lower.includes('stock') ||
      lower.includes('mandi') ||
      text.includes('కూరగాయలు')
    ) {
      category = 'Stock Purchase';
      description = 'Wholesale vegetable / stock purchase';
    } else if (lower.includes('transport') || lower.includes('auto') || lower.includes('fuel')) {
      category = 'Transport';
      description = 'Transport & delivery charges';
    } else if (lower.includes('pack') || lower.includes('bag')) {
      category = 'Packaging';
      description = 'Packaging & bags expense';
    }

    return {
      type: 'expense',
      amount: amount || 300,
      category,
      description,
      date,
      paymentStatus: 'paid',
      confidenceLabel: 'Rule-based Parser (Expense Match)',
      rawText: text,
      language,
    };
  }

  // Default to Income if income keywords or general sale phrase
  let description = 'Vegetable sales';
  if (lower.includes('milk') || lower.includes('dairy')) description = 'Dairy & milk sales';
  else if (lower.includes('tea') || lower.includes('coffee')) description = 'Tea stall sales';
  else if (lower.includes('fruit')) description = 'Fruit sales';
  else if (lower.includes('vegetable') || lower.includes('sabzi') || text.includes('కూరగాయలు')) {
    description = 'Vegetable sales';
  } else if (text.length > 0 && text.length <= 60) {
    description = text;
  }

  return {
    type: 'income',
    amount: amount || 1500,
    category: 'Sales',
    description,
    date,
    paymentStatus: 'paid',
    confidenceLabel: 'Rule-based Parser (Income Match)',
    rawText: text,
    language,
  };
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakText(text: string, language: LanguageCode = 'en'): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const config = getLanguageConfig(language);
    utterance.lang = config.speechLocale;
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    // Pick matching voice if available, else default gracefully
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === config.speechLocale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (match) utterance.voice = match;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
