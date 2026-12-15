import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  Globe,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLanguageConfig, LANGUAGES } from '../data/languages';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  ParsedVoiceTransaction,
  parseVoiceInput,
  speakText,
} from '../services/voiceParser';
import { LanguageCode, TransactionType } from '../types';
import { VoiceRecorder } from '../components/ui/VoiceRecorder';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export const VoiceAssistantPage: React.FC = () => {
  const { user, setLanguage, addTransaction, navigate } = useApp();
  const langConfig = getLanguageConfig(user.language);

  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => isSpeechRecognitionSupported());
  const [transcript, setTranscript] = useState('');
  const [inputMode, setInputMode] = useState<'live' | 'simulated' | 'manual' | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedVoiceTransaction | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [savedBanner, setSavedBanner] = useState<{
    amount: number;
    type: TransactionType;
    description: string;
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const analyzeTranscript = (text: string, mode: 'live' | 'simulated' | 'manual') => {
    if (!text.trim()) return;
    setSavedBanner(null);
    const result = parseVoiceInput(text, user.language);
    setTranscript(text);
    setInputMode(mode);
    setParsed(result);
    setIsEditing(false);
  };

  const handleStartLiveSpeech = () => {
    setSpeechError(null);
    setSavedBanner(null);
    if (!speechSupported) {
      setSpeechError(
        'Live speech recognition is unavailable in this browser. Tap a sample phrase or type below.'
      );
      return;
    }

    const w = window as unknown as Record<string, new () => SpeechRecognitionInstance>;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    try {
      const recognition = new SpeechRec();
      recognition.lang = langConfig.speechLocale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setIsListening(false);
        if (spoken) analyzeTranscript(spoken, 'live');
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        setSpeechError(
          `Microphone unavailable (${ev.error}). Try a sample phrase or manual entry below.`
        );
      };

      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechError('Microphone unavailable. Try a sample phrase or manual entry below.');
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const handleSimulateSample = (sampleText: string) => {
    setSpeechError(null);
    setSavedBanner(null);
    setIsListening(true);
    setTranscript('');
    setParsed(null);
    setTimeout(() => {
      setIsListening(false);
      analyzeTranscript(sampleText, 'simulated');
    }, 480);
  };

  const handleConfirmSave = async () => {
    if (!parsed) return;
    await addTransaction({
      type: parsed.type,
      amount: parsed.amount,
      category: parsed.category,
      description: parsed.description,
      date: parsed.date,
      customerName: parsed.customerName,
      paymentStatus: parsed.paymentStatus,
      source: inputMode === 'simulated' ? 'demo' : 'voice',
      language: user.language,
    });

    if (isSpeechSynthesisSupported()) {
      speakText(
        `Saved ${parsed.type} of ${parsed.amount} rupees for ${parsed.description}.`,
        user.language
      );
    }

    setSavedBanner({
      amount: parsed.amount,
      type: parsed.type,
      description: parsed.description,
    });
    setParsed(null);
    setTranscript('');
    setInputMode(null);
    setIsEditing(false);
  };

  const featuredSamples = [
    {
      label: 'Telugu · Income',
      text: 'ఈరోజు కూరగాయలు అమ్మి 1500 రూపాయలు సంపాదించాను.',
    },
    {
      label: 'English · Income',
      text: 'I earned 1500 rupees selling vegetables today.',
    },
    {
      label: 'Hindi · Income',
      text: 'Aaj sabzi bechkar 1500 rupaye kamaye.',
    },
    {
      label: 'Expense',
      text: 'Today I spent 300 rupees buying vegetables.',
    },
    {
      label: 'Customer Credit',
      text: 'Ramesh bought goods worth 500 rupees on credit.',
    },
    {
      label: 'Repayment',
      text: 'Ramesh repaid 200 rupees today.',
    },
  ];

  return (
    <div className="w-full max-w-xl mx-auto min-w-0 min-h-[calc(100vh-11rem)] flex flex-col justify-between gap-6 py-2">
      {/* Top Language Row & Heading directly on warm ivory */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald">
            Awaaz Voice
          </span>

          <div className="inline-flex items-center gap-1.5 border border-borderline bg-white rounded-lg px-2.5 py-1">
            <Globe className="w-3.5 h-3.5 text-forest" />
            <select
              value={user.language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label="Voice language"
              className="text-xs font-semibold text-charcoal bg-transparent focus:outline-none min-h-[30px]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-center space-y-1.5 pt-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-forest">
            Tell us what happened.
          </h1>
          <p className="text-sm text-charcoal-muted">
            Speak naturally. We&apos;ll take care of the records.
          </p>
        </div>
      </div>

      {/* Central Full-Screen Microphone Studio directly on Ivory */}
      <div className="space-y-5">
        <VoiceRecorder
          isListening={isListening}
          languageLabel={langConfig.nativeName}
          tapLabel={langConfig.ui.tapToSpeak}
          listeningLabel={langConfig.ui.listeningLabel}
          onStart={handleStartLiveSpeech}
          onStop={handleStopListening}
          hasResult={Boolean(parsed)}
          onRetry={() => {
            setParsed(null);
            setTranscript('');
            handleStartLiveSpeech();
          }}
        />

        {/* Recognised Speech Preview */}
        {transcript && (
          <div className="text-center px-4">
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
              Recognised Speech
            </div>
            <p className="text-base font-semibold text-charcoal mt-1 leading-snug">
              &ldquo;{transcript}&rdquo;
            </p>
          </div>
        )}

        {savedBanner && (
          <div className="border-y border-emerald/30 bg-emerald-light/70 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-semantic-success shrink-0" />
              <div className="text-xs sm:text-sm font-bold text-forest capitalize">
                {savedBanner.type} saved · ₹{savedBanner.amount.toLocaleString('en-IN')} (
                {savedBanner.description})
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="text-xs font-bold text-forest underline shrink-0"
            >
              Home
            </button>
          </div>
        )}

        {speechError && (
          <div className="rounded-lg bg-semantic-warningBg px-3.5 py-2.5 flex items-start gap-2 text-xs text-semantic-warning">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{speechError}</span>
          </div>
        )}

        {/* Minimal inline text entry */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            analyzeTranscript(transcript, 'manual');
          }}
          className="flex gap-2 border-b border-borderline pb-2"
        >
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={`Or type: "${langConfig.sampleVoiceCommands[0].text}"`}
            className="flex-1 bg-transparent px-2 py-2.5 text-sm text-charcoal placeholder:text-charcoal-subtle focus:outline-none min-h-[44px]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs min-h-[40px] shrink-0 transition"
          >
            Record
          </button>
        </form>
      </div>

      {/* Example Phrases — Clean horizontal scrollable strip */}
      <div className="space-y-2.5 pt-2">
        <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
          Example Phrases (Tap to Simulate)
        </div>
        <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-2">
          {featuredSamples.map((s) => (
            <button
              key={s.text}
              type="button"
              onClick={() => handleSimulateSample(s.text)}
              className="shrink-0 w-64 text-left p-3.5 rounded-xl bg-white border border-borderline hover:border-forest transition"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald">
                {s.label}
              </div>
              <div className="text-xs font-semibold text-charcoal mt-1 line-clamp-2 leading-snug">
                &ldquo;{s.text}&rdquo;
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Refined Bottom Confirmation Sheet */}
      {parsed && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm voice transaction"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl border border-borderline shadow-elevated p-5 sm:p-6 space-y-4 animate-fade-in safe-pb">
            <div className="flex items-center justify-between border-b border-borderline pb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-forest">
                {parsed.type} detected ·{' '}
                {inputMode === 'live'
                  ? 'Live Speech'
                  : inputMode === 'simulated'
                    ? 'Simulated'
                    : 'Text'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setParsed(null);
                  setIsEditing(false);
                }}
                className="p-1.5 rounded-lg hover:bg-ivory text-charcoal-muted"
                aria-label="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-3xl font-extrabold text-charcoal tabular-nums tracking-tight">
                  ₹{parsed.amount.toLocaleString('en-IN')}
                </div>
                <div className="text-sm font-semibold text-charcoal mt-0.5">
                  {parsed.description}
                </div>
                <div className="text-xs text-charcoal-muted mt-0.5 capitalize">
                  {parsed.date} · {parsed.category}
                  {parsed.customerName ? ` · ${parsed.customerName}` : ''}
                </div>
              </div>

              {isSpeechSynthesisSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${parsed.type} of ${parsed.amount} rupees. ${parsed.description}.`,
                      user.language
                    )
                  }
                  className="w-11 h-11 rounded-xl border border-borderline hover:border-forest text-forest flex items-center justify-center shrink-0"
                  aria-label="Read aloud"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
            </div>

            {isEditing && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-borderline">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-charcoal-muted mb-1">
                    Type
                  </label>
                  <select
                    value={parsed.type}
                    onChange={(e) =>
                      setParsed({
                        ...parsed,
                        type: e.target.value as TransactionType,
                        paymentStatus: e.target.value === 'credit' ? 'credit' : 'paid',
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-borderline text-xs font-semibold min-h-[42px]"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                    <option value="credit">Credit</option>
                    <option value="repayment">Repayment</option>
                    <option value="savings">Savings</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-charcoal-muted mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={parsed.amount}
                    onChange={(e) => setParsed({ ...parsed, amount: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-borderline text-sm font-bold min-h-[42px]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-charcoal-muted mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={parsed.description}
                    onChange={(e) => setParsed({ ...parsed, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-borderline text-xs min-h-[42px]"
                  />
                </div>
                {(parsed.type === 'credit' || parsed.type === 'repayment') && (
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-charcoal-muted mb-1">
                      Customer
                    </label>
                    <input
                      type="text"
                      value={parsed.customerName || ''}
                      onChange={(e) => setParsed({ ...parsed, customerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-borderline text-xs font-semibold min-h-[42px]"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleConfirmSave}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[48px] transition"
              >
                <Check className="w-4 h-4 text-lime" />
                Confirm &amp; Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl border border-borderline text-charcoal font-semibold text-sm min-h-[48px]"
              >
                <Edit3 className="w-4 h-4" />
                {isEditing ? 'Done' : 'Edit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
