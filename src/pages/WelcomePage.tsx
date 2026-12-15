import React from 'react';
import { ArrowRight, Globe, Mic, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Logo';
import { LANGUAGES } from '../data/languages';

export const WelcomePage: React.FC = () => {
  const { navigate, enterDemoDirectly, user, setLanguage } = useApp();

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      <header className="px-5 sm:px-8 py-4 border-b border-borderline">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <Logo size="sm" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('language')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-borderline bg-white text-xs font-semibold text-charcoal min-h-[40px]"
            >
              <Globe className="w-3.5 h-3.5 text-forest" />
              <span>{LANGUAGES.find((l) => l.code === user.language)?.nativeName || 'English'}</span>
            </button>
            <button
              type="button"
              onClick={() => enterDemoDirectly(false)}
              className="px-3.5 py-2 rounded-lg bg-forest text-white text-xs font-bold min-h-[40px]"
            >
              Demo App
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-5 sm:px-8 py-10 sm:py-16 flex items-center">
        <div className="max-w-5xl mx-auto w-full grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-block px-2.5 py-1 rounded bg-lime text-forest text-[11px] font-bold uppercase tracking-[0.08em]">
              Voice-First · Offline-First
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-charcoal tracking-[-0.03em] leading-[1.08]">
              Your business speaks. <span className="text-forest">We listen.</span>
            </h1>

            <p className="text-base text-charcoal-muted leading-relaxed max-w-lg">
              Manage daily income, expenses, customer credit and community savings simply by
              speaking in your language.
            </p>

            {/* Clean Language Selector Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {LANGUAGES.slice(0, 3).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition min-h-[40px] ${
                    user.language === lang.code
                      ? 'bg-forest text-white border-forest'
                      : 'bg-white text-charcoal border-borderline hover:border-forest'
                  }`}
                >
                  {lang.nativeName}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('language')}
                className="text-xs font-bold text-forest hover:underline px-2 py-2"
              >
                +4 languages
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[50px] transition"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => enterDemoDirectly(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-borderline hover:border-forest text-charcoal font-bold text-sm min-h-[50px] transition"
              >
                <Play className="w-4 h-4 fill-current text-forest" />
                Explore Live Demo
              </button>
            </div>
          </div>

          {/* Editorial Ledger Preview Column (replaces cartoon illustration) */}
          <div className="lg:col-span-5 bg-white border border-borderline rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderline">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-charcoal-muted">
                Live Ledger Preview
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-forest">
                <Mic className="w-3.5 h-3.5" /> Telugu / Hindi / EN
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs text-charcoal-muted">Spoken entry</div>
              <div className="text-sm font-semibold text-charcoal">
                &ldquo;ఈరోజు కూరగాయలు అమ్మి 1500 రూపాయలు సంపాదించాను.&rdquo;
              </div>
            </div>

            <div className="divide-y divide-borderline border-y border-borderline text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-charcoal-muted">Vegetable sales</span>
                <strong className="text-semantic-success tabular-nums">+₹1,500</strong>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-charcoal-muted">Ramesh (Bahi Khata)</span>
                <strong className="text-charcoal tabular-nums">₹1,200 due</strong>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-charcoal-muted">Sakhi Savings Circle</span>
                <strong className="text-forest tabular-nums">₹32,000 pooled</strong>
              </div>
            </div>

            <div className="text-[11px] text-charcoal-muted">
              Saved on device via IndexedDB. Syncs automatically when signal returns.
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-borderline px-5 py-4 text-center text-xs text-charcoal-muted">
        <strong className="text-forest">AwaazPay</strong> — Every voice matters. Every transaction
        counts. Every community deserves financial trust.
      </footer>
    </div>
  );
};
