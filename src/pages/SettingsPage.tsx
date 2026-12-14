import React, { useEffect, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  Globe,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/languages';
import { isSupabaseConfigured } from '../services/supabaseClient';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const SettingsPage: React.FC = () => {
  const {
    user,
    updateUser,
    isOnline,
    simulatedOffline,
    toggleSimulatedOffline,
    pendingSyncCount,
    lastSyncedAt,
    syncNow,
    isSyncing,
    resetDemoData,
    navigate,
    pushToast,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [businessType, setBusinessType] = useState(user.businessType);
  const [location, setLocation] = useState(user.location);
  const [phone, setPhone] = useState(user.phone);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setName(user.name);
    setBusinessName(user.businessName);
    setBusinessType(user.businessType);
    setLocation(user.location);
    setPhone(user.phone);
  }, [user]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim() || user.name,
      businessName: businessName.trim() || user.businessName,
      businessType: businessType.trim() || user.businessType,
      location: location.trim() || user.location,
      phone: phone.trim() || user.phone,
    });
    pushToast({
      type: 'success',
      title: 'Profile Saved',
      description: 'Saved locally in your browser storage.',
    });
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      pushToast({
        type: 'info',
        title: 'Install AwaazPay PWA',
        description:
          'Use your browser menu ("Install App" or "Add to Home Screen") to install AwaazPay offline.',
      });
      return;
    }
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-soft flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-forest" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-charcoal">User Profile &amp; Settings</h1>
            <p className="text-sm text-charcoal-muted mt-0.5">
              Manage your shop profile, offline sync controls, PWA install, and demo data.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstallPwa}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-forest text-white font-bold text-sm shrink-0"
        >
          <Download className="w-4 h-4 text-turmeric" />
          Install Offline App (PWA)
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4"
        >
          <h2 className="text-base font-extrabold text-charcoal">Merchant Profile</h2>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">Owner Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">
                Business Type
              </label>
              <input
                type="text"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal-muted mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-charcoal-muted mb-1">
              Phone (Demo Display Only)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderline text-sm font-semibold"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => navigate('language')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
            >
              <Globe className="w-4 h-4" />
              Language:{' '}
              {LANGUAGES.find((l) => l.code === user.language)?.nativeName || 'English'}
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-sm"
            >
              <Save className="w-4 h-4 text-turmeric" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Offline Sync & Demo Controls */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-charcoal">
                Offline-First Storage &amp; Sync
              </h2>
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-light text-forest text-xs font-bold">
                  <Cloud className="w-3.5 h-3.5" /> Online
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-turmeric-light text-charcoal text-xs font-bold">
                  <CloudOff className="w-3.5 h-3.5" /> Offline
                </span>
              )}
            </div>

            <div className="rounded-2xl bg-cream border border-borderline p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Local Storage Engine</span>
                <strong className="text-charcoal">IndexedDB + LocalStorage</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Pending Sync Queue</span>
                <strong className="text-amber-800">{pendingSyncCount} transactions</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Remote Backend</span>
                <strong className="text-charcoal">
                  {supabaseReady ? 'Supabase Connected' : 'Local Demo Sync Mode'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-muted">Last Synced</span>
                <strong className="text-charcoal">
                  {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString('en-IN') : 'Never'}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => toggleSimulatedOffline()}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold border transition ${
                  simulatedOffline
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-turmeric-light text-charcoal border-turmeric'
                }`}
              >
                {simulatedOffline ? 'Switch Back Online' : 'Simulate Offline Mode'}
              </button>
              <button
                type="button"
                onClick={syncNow}
                disabled={isSyncing}
                className="flex-1 py-2.5 px-4 rounded-xl bg-forest text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                Sync Now
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-borderline p-5 sm:p-6 shadow-card space-y-3">
            <h2 className="text-base font-extrabold text-charcoal">Demo Controls &amp; Privacy</h2>
            <p className="text-xs text-charcoal-muted leading-relaxed">
              Resetting restores the preloaded Lakshmi Fresh Vegetables ledger, 4 Bahi Khata
              customers, and Sakhi Women&apos;s Savings Circle sample data.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full py-3 rounded-2xl border-2 border-red-200 bg-red-50 hover:bg-red-100 text-red-800 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
            <div className="flex items-start gap-2 text-xs text-charcoal-muted pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
              <span>
                No bank credentials collected. Only public anon env keys are ever supported for
                optional Supabase sync.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
