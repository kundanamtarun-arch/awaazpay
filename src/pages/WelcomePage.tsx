import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Globe,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Logo';
import { MerchantIllustration } from '../components/MerchantIllustration';
import { LANGUAGES } from '../data/languages';

export const WelcomePage: React.FC = () => {
  const { navigate, enterDemoDirectly, user, setLanguage } = useApp();

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <header className="px-4 sm:px-8 py-4 border-b border-borderline bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Logo size="md" showTagline />
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('language')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-borderline bg-white hover:bg-cream-muted text-xs sm:text-sm font-bold text-charcoal"
            >
              <Globe className="w-4 h-4 text-forest" />
              <span className="hidden sm:inline">Language:</span>{' '}
              {LANGUAGES.find((l) => l.code === user.language)?.nativeName || 'English'}
            </button>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-dark text-white text-xs sm:text-sm font-bold transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="px-4 sm:px-8 py-10 sm:py-16">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-soft border border-emerald/25 text-forest text-xs font-extrabold">
                <WifiOff className="w-3.5 h-3.5 text-emerald" />
                Offline-First · Voice-Powered · Built for Rural &amp; Small Businesses
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-charcoal tracking-tight leading-[1.15]">
                Your business speaks.{' '}
                <span className="text-forest">We listen.</span>
              </h1>

              <p className="text-base sm:text-lg text-charcoal-muted leading-relaxed max-w-xl">
                Manage daily income, expenses, customer credit and community savings simply by
                speaking in your language.
              </p>

              {/* Prominent Language Quick Chips (English & Telugu highlighted) */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-charcoal-muted mr-1">Try in:</span>
                {LANGUAGES.slice(0, 3).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                      user.language === lang.code
                        ? 'bg-forest text-white border-forest'
                        : 'bg-white text-charcoal border-borderline hover:border-forest'
                    }`}
                  >
                    {lang.nativeName}
                    {lang.prominent && lang.code !== 'en' ? ' ★' : ''}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => navigate('language')}
                  className="text-xs font-bold text-forest hover:underline px-2 py-1"
                >
                  +4 more languages
                </button>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => enterDemoDirectly(true)}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-base shadow-soft transition"
                >
                  <Play className="w-5 h-5 text-turmeric fill-current" />
                  Explore Live Demo (7 Steps)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white hover:bg-cream-muted border-2 border-forest text-forest font-extrabold text-base transition"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-charcoal-muted pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald" />
                  Works without internet (IndexedDB)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald" />
                  No bank login required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-turmeric-dark" />
                  Preloaded Demo: Lakshmi Fresh Vegetables
                </span>
              </div>
            </div>

            <MerchantIllustration />
          </div>
        </section>

        {/* Three Feature Highlights */}
        <section className="px-4 sm:px-8 pb-14">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl border border-borderline p-6 shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-forest-soft flex items-center justify-center">
                <Mic className="w-6 h-6 text-forest" />
              </div>
              <h2 className="text-lg font-extrabold text-charcoal">
                Speak in Telugu, Hindi or English
              </h2>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Simply say &ldquo;ఈరోజు కూరగాయలు అమ్మి 1500 రూపాయలు సంపాదించాను&rdquo; or
                &ldquo;Ramesh bought ₹500 on credit&rdquo; — AwaazPay records it cleanly.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-borderline p-6 shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-turmeric-light flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-turmeric-dark" />
              </div>
              <h2 className="text-lg font-extrabold text-charcoal">
                Digital Bahi Khata &amp; Offline Sync
              </h2>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Track customer credit, partial repayments, and daily shop cashflow even in zero-network
                mandis. Syncs automatically when signal returns.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-borderline p-6 shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-light flex items-center justify-center">
                <Users className="w-6 h-6 text-emerald-dark" />
              </div>
              <h2 className="text-lg font-extrabold text-charcoal">
                Trust Circle for Women&apos;s SHGs
              </h2>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Transparent shared savings, monthly ₹500 contributions, community loan tracking, and
                verifiable reference IDs for Self-Help Groups.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-borderline bg-white px-4 sm:px-8 py-5 text-center text-xs text-charcoal-muted">
        <strong className="text-forest">AwaazPay</strong> — &ldquo;Speak naturally. Record
        instantly. Understand your money. Build financial trust.&rdquo;
      </footer>
    </div>
  );
};
