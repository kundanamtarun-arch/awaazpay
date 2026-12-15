import React from 'react';
import { Mic, RotateCcw, Square } from 'lucide-react';

interface VoiceRecorderProps {
  isListening: boolean;
  languageLabel: string;
  tapLabel: string;
  listeningLabel: string;
  onStart: () => void;
  onStop: () => void;
  onRetry?: () => void;
  hasResult?: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  isListening,
  languageLabel,
  tapLabel,
  listeningLabel,
  onStart,
  onStop,
  onRetry,
  hasResult = false,
}) => {
  return (
    <div className="flex flex-col items-center text-center py-6">
      {/* Minimal microphone button — editorial calm, zero neon/glow rings */}
      <button
        type="button"
        onClick={isListening ? onStop : onStart}
        className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition active:scale-95 focus:outline-none focus:ring-4 focus:ring-lime ${
          isListening
            ? 'bg-semantic-error text-white'
            : 'bg-forest hover:bg-forest-dark text-white shadow-elevated'
        }`}
        aria-label={isListening ? 'Stop recording' : tapLabel}
      >
        {isListening ? (
          <>
            <Square className="w-8 h-8 fill-current mb-1" />
            <span className="text-[11px] font-bold tracking-wide">Stop</span>
          </>
        ) : (
          <>
            <Mic className="w-9 h-9 text-lime mb-1" />
            <span className="text-[11px] font-bold tracking-wide">{tapLabel}</span>
          </>
        )}
      </button>

      {/* Subtle animated waveform / status line */}
      <div className="mt-5 min-h-[36px] flex flex-col items-center justify-center gap-2">
        {isListening ? (
          <div className="flex items-center gap-2" aria-live="polite">
            <div className="flex items-center gap-1 h-5">
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                <span
                  key={idx}
                  className="w-[3px] h-5 rounded-full bg-forest animate-wave-bar"
                  style={{ animationDelay: `${idx * 0.09}s` }}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-forest">{listeningLabel}</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-charcoal-muted">
              Listening mode: <strong className="text-forest">{languageLabel}</strong>
            </span>
            {hasResult && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
