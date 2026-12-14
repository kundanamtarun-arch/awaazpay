import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Edit3,
  Globe,
  Mic,
  MicOff,
  Sparkles,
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
  const { user, setLanguage, addTransaction, navigate, pushToast } = useApp();
  const langConfig = getLanguageConfig(user.language);

  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(() => isSpeechRecognitionSupported());
  const [transcript, setTranscript] = useState('');
  const [inputMode, setInputMode] = useState<'live' | 'simulated' | 'manual' | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedVoiceTransaction | null>(null);
  const [isEditing, setIsEditing] = useState(false);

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
    const result = parseVoiceInput(text, user.language);
    setTranscript(text);
    setInputMode(mode);
    setParsed(result);
    setIsEditing(false);
  };

  const handleStartLiveSpeech = () => {
    setSpeechError(null);
    if (!speechSupported) {
      setSpeechError(
        'Browser live speech recognition is not supported in this browser. Use the sample voice simulator or type below.'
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
        if (spoken) {
          analyzeTranscript(spoken, 'live');
        }
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        setSpeechError(
          `Microphone error (${ev.error}). You can use the clearly labelled Demo Voice Simulator or manual text box below.`
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechError(
        'Could not access microphone. Please use the Demo Voice Simulator or manual entry below.'
      );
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
    setIsListening(true);
    setTranscript('');
    setParsed(null);
    setTimeout(() => {
      setIsListening(false);
      analyzeTranscript(sampleText, 'simulated');
    }, 650);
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

    setParsed(null);
    setTranscript('');
    setInputMode(null);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setParsed(null);
    setIsEditing(false);
  };

  const featuredSamples = [
    {
      badge: 'Telugu Income',
      text: 'ఈరోజు కూరగాయలు అమ్మి 1500 రూపాయలు సంపాదించాను.',
    },
    {
      badge: 'English Income',
      text: 'I earned 1500 rupees selling vegetables today.',
    },
    {
      badge: 'Hindi Income',
      text: 'Aaj sabzi bechkar 1500 rupaye kamaye.',
    },
    {
      badge: 'Expense',
      text: 'Today I spent 300 rupees buying vegetables.',
    },
    {
      badge: 'Customer Credit',
      text: 'Ramesh bought goods worth 500 rupees on credit.',
    },
    {
      badge: 'Loan Repayment',
      text: 'Ramesh repaid 200 rupees today.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Language Selector */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald">
            <Sparkles className="w-3.5 h-3.5" />
            Awaaz Voice Transaction Assistant
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal mt-1">
            Tell Awaaz what happened today.
          </h1>
          <p className="text-sm text-charcoal-muted mt-0.5">
            {langConfig.ui.voiceHeading}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-4 h-4 text-forest" />
          <select
            value={user.language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            aria-label="Select voice language"
            className="px-3.5 py-2.5 rounded-xl border border-borderline bg-cream text-sm font-bold text-charcoal focus:outline-none focus:ring-2 focus:ring-emerald"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName} ({l.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Microphone Stage */}
      <div className="bg-white rounded-3xl border border-borderline p-6 sm:p-10 shadow-card flex flex-col items-center text-center">
        <div className="relative flex items-center justify-center my-4">
          {isListening && (
            <>
              <span className="absolute w-36 h-36 rounded-full bg-emerald/25 animate-pulse-ring" />
              <span className="absolute w-44 h-44 rounded-full bg-turmeric/25 animate-pulse-ring" />
            </>
          )}
          <button
            type="button"
            onClick={isListening ? handleStopListening : handleStartLiveSpeech}
            className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center shadow-soft transition transform active:scale-95 ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-forest hover:bg-forest-dark text-white'
            }`}
            aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
          >
            {isListening ? (
              <MicOff className="w-10 h-10 mb-1" />
            ) : (
              <Mic className="w-10 h-10 text-turmeric mb-1" />
            )}
            <span className="text-xs font-extrabold">
              {isListening ? 'Stop' : langConfig.ui.tapToSpeak}
            </span>
          </button>
        </div>

        {/* Listening Indicator / Waveform */}
        {isListening ? (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-center gap-1.5 h-8">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-7 rounded-full bg-emerald animate-wave-bar"
                  style={{ animationDelay: `${i * 0.12}s` }}
                />
              ))}
            </div>
            <p className="text-sm font-bold text-forest">{langConfig.ui.listeningLabel}</p>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mt-2">
            {speechSupported
              ? `Tap the microphone and speak in ${langConfig.name} (${langConfig.speechLocale}), or test instantly with the sample voice commands below.`
              : 'Live microphone speech recognition is unavailable in this browser. Use the clearly labelled Simulated Voice Fallback or type manually below.'}
          </p>
        )}

        {speechError && (
          <div className="mt-4 max-w-lg w-full rounded-2xl bg-turmeric-light border border-turmeric p-3.5 text-left flex items-start gap-2.5 text-xs text-charcoal">
            <AlertCircle className="w-4 h-4 text-turmeric-dark shrink-0 mt-0.5" />
            <span>{speechError}</span>
          </div>
        )}

        {/* Manual text fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            analyzeTranscript(transcript, 'manual');
          }}
          className="mt-6 w-full max-w-xl flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={`Type or speak: "${langConfig.sampleVoiceCommands[0].text}"`}
            className="flex-1 px-4 py-3.5 rounded-2xl border border-borderline bg-cream text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald"
          />
          <button
            type="submit"
            className="px-6 py-3.5 rounded-2xl bg-emerald hover:bg-emerald-dark text-white font-extrabold text-sm shrink-0 transition"
          >
            Detect Transaction
          </button>
        </form>
      </div>

      {/* Confirmation Card */}
      {parsed && (
        <div className="bg-white rounded-3xl border-2 border-forest p-6 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-soft text-forest text-xs font-extrabold">
                {inputMode === 'live'
                  ? 'Live Browser Speech Recognition'
                  : inputMode === 'simulated'
                    ? 'Simulated Voice Fallback (Demo Sample)'
                    : 'Manual Text Parser'}
              </span>
              <h2 className="text-xl font-extrabold text-charcoal mt-2">Transaction Detected</h2>
            </div>

            {isSpeechSynthesisSupported() && (
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `Detected ${parsed.type} of ${parsed.amount} rupees. ${parsed.description}.`,
                    user.language
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream hover:bg-cream-muted border border-borderline text-xs font-bold text-forest"
              >
                <Volume2 className="w-4 h-4" /> Read Aloud
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-cream p-3.5 text-sm text-charcoal italic border border-borderline">
            &ldquo;{parsed.rawText}&rdquo;
          </div>

          {!isEditing ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-forest-soft/50 rounded-2xl p-4 border border-emerald/20">
              <div>
                <div className="text-xs font-semibold text-charcoal-muted">Type</div>
                <div className="text-base font-extrabold capitalize text-forest">{parsed.type}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-charcoal-muted">Amount</div>
                <div className="text-base font-extrabold text-charcoal">
                  ₹{parsed.amount.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-charcoal-muted">Category</div>
                <div className="text-sm font-bold text-charcoal">{parsed.category}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-charcoal-muted">Description</div>
                <div className="text-sm font-bold text-charcoal">{parsed.description}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-charcoal-muted">Date</div>
                <div className="text-sm font-bold text-charcoal">{parsed.date}</div>
              </div>
              {parsed.customerName && (
                <div>
                  <div className="text-xs font-semibold text-charcoal-muted">Customer</div>
                  <div className="text-sm font-bold text-amber-800">{parsed.customerName}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3 bg-cream rounded-2xl p-4 border border-borderline">
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">Type</label>
                <select
                  value={parsed.type}
                  onChange={(e) =>
                    setParsed({
                      ...parsed,
                      type: e.target.value as TransactionType,
                      paymentStatus: e.target.value === 'credit' ? 'credit' : 'paid',
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-borderline bg-white text-sm font-bold"
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                  <option value="credit">Credit</option>
                  <option value="repayment">Repayment</option>
                  <option value="savings">Savings</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={parsed.amount}
                  onChange={(e) => setParsed({ ...parsed, amount: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl border border-borderline bg-white text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">Category</label>
                <input
                  type="text"
                  value={parsed.category}
                  onChange={(e) => setParsed({ ...parsed, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-borderline bg-white text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal-muted mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={parsed.description}
                  onChange={(e) => setParsed({ ...parsed, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-borderline bg-white text-sm font-bold"
                />
              </div>
              {(parsed.type === 'credit' || parsed.type === 'repayment') && (
                <div>
                  <label className="block text-xs font-bold text-charcoal-muted mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={parsed.customerName || ''}
                    onChange={(e) => setParsed({ ...parsed, customerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-borderline bg-white text-sm font-bold"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleConfirmSave}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-sm transition"
            >
              <Check className="w-4 h-4 text-turmeric" />
              Confirm and Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditing((e) => !e)}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-cream hover:bg-cream-muted border border-borderline text-charcoal font-bold text-sm"
            >
              <Edit3 className="w-4 h-4" />
              {isEditing ? 'Done Editing' : 'Edit Details'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border border-borderline text-charcoal-muted hover:bg-red-50 hover:text-red-700 font-bold text-sm"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Simulated Voice-Input Fallback Commands */}
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-charcoal">
              Simulated Voice Commands (Offline / Demo Fallback)
            </h2>
            <p className="text-xs text-charcoal-muted">
              Clearly labelled demo utterances for testing without microphone permissions or
              network speech services.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              pushToast({
                type: 'info',
                title: 'Opening Dashboard',
                description: 'Verify updated totals after confirming your voice entry.',
              });
              navigate('dashboard');
            }}
            className="text-xs font-extrabold text-forest hover:underline"
          >
            Check Dashboard Totals →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {featuredSamples.map((sample) => (
            <button
              key={sample.text}
              type="button"
              onClick={() => handleSimulateSample(sample.text)}
              className="text-left p-4 rounded-2xl bg-cream hover:bg-forest-soft border border-borderline hover:border-forest transition group"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-borderline text-[11px] font-extrabold text-forest mb-2">
                {sample.badge}
              </span>
              <p className="text-sm font-bold text-charcoal group-hover:text-forest leading-snug">
                &ldquo;{sample.text}&rdquo;
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
