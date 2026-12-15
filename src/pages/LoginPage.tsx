import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from '../components/Logo';
import { LANGUAGES } from '../data/languages';
import { LanguageCode } from '../types';
import { FormField } from '../components/ui/FormField';
import { parseVoiceInput } from '../services/voiceParser';

const BUSINESS_TYPES = [
  'Vegetable & Produce Shop',
  'Kirana / Grocery Store',
  'Street Vendor / Cart',
  'Tea Stall / Tiffin Center',
  'Tailoring / Artisan Business',
  'Dairy & Poultry',
  "Women's Self-Help Group (SHG)",
];

const TOTAL_STEPS = 6;

export const LoginPage: React.FC = () => {
  const { user, updateUser, navigate, enterDemoDirectly, pushToast } = useApp();

  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState<LanguageCode>(user.language || 'en');
  const [name, setName] = useState(user.name || 'Lakshmi');
  const [phone, setPhone] = useState(user.phone || '+91 98480 23415');
  const [businessName, setBusinessName] = useState(user.businessName || 'Lakshmi Fresh Vegetables');
  const [businessType, setBusinessType] = useState(user.businessType || BUSINESS_TYPES[0]);
  const [location, setLocation] = useState(user.location || 'Guntur, Andhra Pradesh');
  const [sampleTested, setSampleTested] = useState(false);

  const selectedLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const samplePreview = parseVoiceInput(selectedLang.sampleVoiceCommands[0].text, language);

  const finishOnboarding = () => {
    updateUser({
      name: name.trim() || 'Lakshmi',
      phone: phone.trim() || '+91 98480 23415',
      businessName: businessName.trim() || 'Lakshmi Fresh Vegetables',
      businessType,
      language,
      location: location.trim() || 'India',
      onboarded: true,
      loggedIn: true,
    });
    pushToast({
      type: 'success',
      title: `Welcome, ${name.trim() || 'Lakshmi'}`,
      description: 'Your shop ledger is ready.',
    });
    navigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      {/* Hairline Progress Bar */}
      <div className="h-1 bg-ivory-muted w-full">
        <div
          className="h-full bg-forest transition-all duration-200"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      <div className="max-w-lg w-full mx-auto flex-1 flex flex-col justify-between px-5 py-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep((s) => s - 1) : navigate('welcome'))}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            {step > 1 ? 'Back' : 'Home'}
          </button>

          <Logo size="sm" />

          <button
            type="button"
            onClick={() => enterDemoDirectly(false)}
            className="text-xs font-bold text-forest hover:underline min-h-[40px]"
          >
            Skip to Demo
          </button>
        </div>

        {/* Clean Step Canvas directly on Ivory (no puffy card wrapper) */}
        <div className="py-6 space-y-6 flex-1 flex flex-col justify-center">
          <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
            Step {step} of {TOTAL_STEPS}
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h1 className="text-3xl font-extrabold tracking-tight text-charcoal">
                Welcome to AwaazPay.
              </h1>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Financial management should feel as simple as having a conversation. Speak your
                daily sales, track customer credit, and manage group savings — even without
                internet.
              </p>
              <div className="border-l-2 border-forest pl-4 py-1 text-xs text-charcoal-muted">
                AwaazPay never asks for bank passwords, PINs, or sensitive banking credentials.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
                Choose your preferred language.
              </h1>
              <div className="divide-y divide-borderline border-y border-borderline bg-white rounded-xl overflow-hidden">
                {LANGUAGES.map((lang) => {
                  const active = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code)}
                      className={`w-full px-4 py-3 text-left flex items-center justify-between transition min-h-[50px] ${
                        active ? 'bg-forest text-white' : 'hover:bg-ivory text-charcoal'
                      }`}
                    >
                      <div>
                        <span className="text-sm font-bold">{lang.nativeName}</span>
                        <span
                          className={`ml-2 text-xs ${
                            active ? 'text-white/75' : 'text-charcoal-muted'
                          }`}
                        >
                          {lang.name}
                        </span>
                      </div>
                      {active && <Check className="w-4 h-4 text-lime" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
                Enter personal details.
              </h1>
              <FormField label="Your Name" htmlFor="onb-name" required>
                <input
                  id="onb-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-borderline bg-white text-sm font-semibold min-h-[48px]"
                />
              </FormField>
              <FormField label="Phone Number (Optional)" htmlFor="onb-phone">
                <input
                  id="onb-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-borderline bg-white text-sm font-semibold min-h-[48px]"
                />
              </FormField>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
                Add business information.
              </h1>
              <FormField label="Business Name" htmlFor="onb-biz" required>
                <input
                  id="onb-biz"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-borderline bg-white text-sm font-semibold min-h-[48px]"
                />
              </FormField>
              <FormField label="Business Type" htmlFor="onb-type">
                <select
                  id="onb-type"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-borderline bg-white text-sm font-semibold min-h-[48px]"
                >
                  {BUSINESS_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Location" htmlFor="onb-loc">
                <input
                  id="onb-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-borderline bg-white text-sm font-semibold min-h-[48px]"
                />
              </FormField>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
                Just speak naturally.
              </h1>
              <p className="text-xs text-charcoal-muted">
                Example in <strong>{selectedLang.nativeName}</strong>:
              </p>
              <div className="bg-white border border-borderline rounded-xl p-4 space-y-3">
                <div className="text-sm font-semibold text-charcoal">
                  &ldquo;{selectedLang.sampleVoiceCommands[0].text}&rdquo;
                </div>
                {!sampleTested ? (
                  <button
                    type="button"
                    onClick={() => setSampleTested(true)}
                    className="w-full py-2.5 rounded-lg bg-forest text-white text-xs font-bold min-h-[44px]"
                  >
                    Preview Ledger Entry
                  </button>
                ) : (
                  <div className="border-t border-borderline pt-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-forest capitalize">{samplePreview.type}</div>
                      <div className="text-charcoal-muted">{samplePreview.description}</div>
                    </div>
                    <div className="text-base font-extrabold text-semantic-success tabular-nums">
                      +₹{samplePreview.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-charcoal">
                Works offline on your device.
              </h1>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Records are stored locally in IndexedDB so you never lose a sale when network drops.
                When internet returns, pending transactions sync automatically.
              </p>
              <dl className="divide-y divide-borderline border-y border-borderline text-xs">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-charcoal-muted">Shop</dt>
                  <dd className="font-bold text-charcoal">{businessName}</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-charcoal-muted">Language</dt>
                  <dd className="font-bold text-forest">{selectedLang.nativeName}</dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-charcoal-muted">Offline Mode</dt>
                  <dd className="font-bold text-semantic-success">Ready</dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="flex items-center gap-2.5 pt-4 border-t border-borderline">
          {step >= 3 && step < 6 && (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-4 py-3 rounded-xl border border-borderline bg-white text-xs font-semibold text-charcoal-muted min-h-[48px]"
            >
              Skip
            </button>
          )}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[48px]"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishOnboarding}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-forest hover:bg-forest-dark text-white font-bold text-sm min-h-[48px]"
            >
              Enter AwaazPay
              <Check className="w-4 h-4 text-lime" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
