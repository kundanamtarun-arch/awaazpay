import React from 'react';
import { ArrowLeft, Check, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/languages';
import { speakText } from '../services/voiceParser';

export const LanguagePage: React.FC = () => {
  const { user, setLanguage, navigate } = useApp();

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {!user.loggedIn && (
            <button
              type="button"
              onClick={() => navigate('welcome')}
              className="p-2 rounded-lg bg-white border border-borderline text-forest min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">Language</h1>
            <p className="text-xs sm:text-sm text-charcoal-muted">
              Select your preferred language for voice &amp; greetings.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(user.loggedIn ? 'voice' : 'login')}
          className="px-4 py-2 rounded-lg bg-forest text-white font-bold text-xs min-h-[40px]"
        >
          {user.loggedIn ? 'Open Voice' : 'Continue'}
        </button>
      </div>

      {/* Editorial Hairline List */}
      <div className="bg-white border border-borderline rounded-xl divide-y divide-borderline overflow-hidden">
        {LANGUAGES.map((lang) => {
          const active = user.language === lang.code;
          return (
            <div
              key={lang.code}
              className={`p-4 flex items-center justify-between gap-3 ${
                active ? 'bg-forest-soft/60' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => setLanguage(lang.code)}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-charcoal">{lang.nativeName}</span>
                  <span className="text-xs text-charcoal-muted">{lang.name}</span>
                  {active && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-forest text-white text-[10px] font-bold">
                      <Check className="w-3 h-3 text-lime" /> Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-charcoal-muted mt-1 truncate">
                  &ldquo;{lang.sampleVoiceCommands[0].text}&rdquo;
                </p>
              </button>

              <button
                type="button"
                onClick={() => speakText(lang.ui.welcomeHeadline, lang.code)}
                className="p-2.5 rounded-lg border border-borderline hover:border-forest text-forest min-h-[42px] min-w-[42px] flex items-center justify-center shrink-0"
                aria-label={`Listen in ${lang.name}`}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
