import React, { useState } from 'react';
import { ArrowLeft, Check, Play, ShieldCheck, Store, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Logo';
import { LANGUAGES } from '../data/languages';
import { LanguageCode } from '../types';

const BUSINESS_TYPES = [
  'Vegetable & Produce Shop',
  'Kirana / Grocery Store',
  'Street Vendor / Cart',
  'Tea Stall / Tiffin Center',
  'Tailoring / Artisan Business',
  'Dairy & Poultry',
  "Women's Self-Help Group (SHG)",
];

export const LoginPage: React.FC = () => {
  const { user, updateUser, navigate, enterDemoDirectly, pushToast } = useApp();

  const [name, setName] = useState(user.name || 'Lakshmi');
  const [businessName, setBusinessName] = useState(user.businessName || 'Lakshmi Fresh Vegetables');
  const [businessType, setBusinessType] = useState(user.businessType || BUSINESS_TYPES[0]);
  const [language, setLanguage] = useState<LanguageCode>(user.language || 'en');
  const [location, setLocation] = useState(user.location || 'Guntur, Andhra Pradesh');

  const handleCompleteOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim() || 'Lakshmi',
      businessName: businessName.trim() || 'Lakshmi Fresh Vegetables',
      businessType,
      language,
      location: location.trim() || 'India',
      onboarded: true,
      loggedIn: true,
    });
    pushToast({
      type: 'success',
      title: `Welcome, ${name.trim() || 'Lakshmi'}!`,
      description: 'Your offline-first shop ledger is ready.',
    });
    navigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center px-4 py-8">
      <div className="max-w-2xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('welcome')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
          <Logo size="sm" />
        </div>

        {/* Instant Demo Card */}
        <div className="bg-forest text-white rounded-3xl p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-turmeric">
              <UserCheck className="w-4 h-4" />
              Instant Demo Access — No Registration Needed
            </div>
            <h2 className="text-xl font-extrabold">Explore Lakshmi Fresh Vegetables</h2>
            <p className="text-xs sm:text-sm text-white/80">
              Jump straight in with preloaded sales, Bahi Khata credits, and Sakhi Women&apos;s
              Savings Circle data.
            </p>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => enterDemoDirectly(false)}
              className="px-5 py-3 rounded-2xl bg-turmeric hover:bg-turmeric-dark text-charcoal font-extrabold text-sm transition"
            >
              Enter Demo Dashboard
            </button>
            <button
              type="button"
              onClick={() => enterDemoDirectly(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Start Guided 7-Step Demo
            </button>
          </div>
        </div>

        {/* Custom Merchant Onboarding Form */}
        <div className="bg-white rounded-3xl border border-borderline shadow-card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-forest-soft flex items-center justify-center">
              <Store className="w-5 h-5 text-forest" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-charcoal">
                Set Up Your Business Ledger
              </h1>
              <p className="text-xs sm:text-sm text-charcoal-muted">
                Saved privately on your device — works offline anytime.
              </p>
            </div>
          </div>

          <form onSubmit={handleCompleteOnboarding} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Lakshmi"
                  className="w-full px-4 py-3 rounded-xl border border-borderline text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                  Business / Shop Name
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Lakshmi Fresh Vegetables"
                  className="w-full px-4 py-3 rounded-xl border border-borderline text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                  Business Type
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-borderline text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald"
                >
                  {BUSINESS_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-1.5">
                  Location (Village / Town / City)
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Guntur, Andhra Pradesh"
                  className="w-full px-4 py-3 rounded-xl border border-borderline text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-charcoal-muted mb-2">
                Preferred Language (English &amp; Telugu highlighted)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {LANGUAGES.map((lang) => {
                  const selected = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                        selected
                          ? 'bg-forest text-white border-forest shadow-sm'
                          : lang.prominent
                            ? 'bg-forest-soft/50 text-charcoal border-emerald/30 hover:border-forest'
                            : 'bg-cream text-charcoal border-borderline hover:bg-cream-muted'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold leading-tight">{lang.nativeName}</div>
                        <div
                          className={`text-[11px] ${
                            selected ? 'text-white/80' : 'text-charcoal-muted'
                          }`}
                        >
                          {lang.name}
                        </div>
                      </div>
                      {selected && <Check className="w-4 h-4 text-turmeric shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-cream p-3.5 flex items-start gap-2.5 text-xs text-charcoal-muted border border-borderline">
              <ShieldCheck className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
              <span>
                Prototype privacy guarantee: AwaazPay never asks for bank passwords, PINs, or
                sensitive banking credentials.
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-forest hover:bg-forest-dark text-white font-extrabold text-base shadow-sm transition"
            >
              Save Profile &amp; Open AwaazPay
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
