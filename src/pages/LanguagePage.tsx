import React from 'react';
import { CheckCircle2, Globe, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/languages';
import { speakText } from '../services/voiceParser';

export const LanguagePage: React.FC = () => {
  const { user, setLanguage, navigate } = useApp();

  const handleSelect = (code: typeof user.language) => {
    setLanguage(code);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-borderline p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-soft flex items-center justify-center shrink-0">
            <Globe className="w-6 h-6 text-forest" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal">
              Choose Your Language
            </h1>
            <p className="text-sm text-charcoal-muted mt-0.5">
              Speak naturally in your preferred language. Telugu and English are featured for quick
              demo switching.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(user.loggedIn ? 'voice' : 'login')}
          className="px-5 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-sm shrink-0"
        >
          {user.loggedIn ? 'Test Voice Assistant' : 'Continue Setup'}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {LANGUAGES.map((lang) => {
          const active = user.language === lang.code;
          return (
            <div
              key={lang.code}
              className={`rounded-3xl border p-5 transition flex flex-col justify-between gap-4 ${
                active
                  ? 'bg-forest text-white border-forest shadow-soft'
                  : lang.prominent
                    ? 'bg-white border-emerald/40 shadow-card'
                    : 'bg-white border-borderline shadow-card'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-2xl font-extrabold">{lang.nativeName}</div>
                    <div
                      className={`text-sm font-semibold ${
                        active ? 'text-white/80' : 'text-charcoal-muted'
                      }`}
                    >
                      {lang.name} · {lang.regionHint}
                    </div>
                  </div>
                  {active ? (
                    <CheckCircle2 className="w-6 h-6 text-turmeric shrink-0" />
                  ) : lang.prominent ? (
                    <span className="px-2.5 py-1 rounded-full bg-turmeric-light text-charcoal text-[11px] font-extrabold">
                      Featured Demo
                    </span>
                  ) : null}
                </div>

                <div
                  className={`rounded-2xl p-3 text-xs leading-relaxed ${
                    active ? 'bg-white/10 text-white/95' : 'bg-cream text-charcoal'
                  }`}
                >
                  <div className="font-bold opacity-80 mb-1">Sample Voice Command:</div>
                  &ldquo;{lang.sampleVoiceCommands[0].text}&rdquo;
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition ${
                    active
                      ? 'bg-turmeric text-charcoal'
                      : 'bg-forest hover:bg-forest-dark text-white'
                  }`}
                >
                  {active ? 'Selected' : `Select ${lang.name}`}
                </button>
                <button
                  type="button"
                  onClick={() => speakText(lang.ui.welcomeHeadline, lang.code)}
                  className={`p-2.5 rounded-xl border transition ${
                    active
                      ? 'border-white/30 hover:bg-white/15 text-white'
                      : 'border-borderline hover:bg-cream-muted text-forest'
                  }`}
                  title="Listen to sample greeting"
                  aria-label={`Listen in ${lang.name}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
