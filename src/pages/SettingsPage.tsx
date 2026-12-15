import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Globe,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/languages';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { FormField } from '../components/ui/FormField';
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog';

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
    serverSyncConfigured,
    syncNow,
    isSyncing,
    resetDemoData,
    navigate,
    startGuidedDemo,
    pushToast,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [businessType, setBusinessType] = useState(user.businessType);
  const [location, setLocation] = useState(user.location);
  const [phone, setPhone] = useState(user.phone);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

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
      description: 'Saved locally on your device.',
    });
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      pushToast({
        type: 'info',
        title: 'Install AwaazPay',
        description: 'Use your browser menu ("Add to Home Screen" or "Install App").',
      });
      return;
    }
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const toolsMenu = [
    { page: 'credit-book' as const, label: 'Digital Bahi Khata', sub: 'Customer credit', icon: BookOpen },
    { page: 'scanner' as const, label: 'Receipt Scanner', sub: 'Bills & expenses', icon: Camera },
    { page: 'insights' as const, label: 'Awaaz Insights', sub: 'Money summary', icon: Sparkles },
    { page: 'reports' as const, label: 'Reports & Export', sub: 'CSV & PDF', icon: FileSpreadsheet },
    {
      page: 'language' as const,
      label: 'Language',
      sub: LANGUAGES.find((l) => l.code === user.language)?.nativeName || 'English',
      icon: Globe,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-borderline">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-forest text-lime font-extrabold text-base flex items-center justify-center shrink-0">
            {user.name.trim().charAt(0).toUpperCase() || 'L'}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-charcoal truncate">{user.name}</h1>
            <p className="text-xs text-charcoal-muted truncate">
              {user.businessName} · {user.location}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstallPwa}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-borderline bg-white text-forest font-bold text-xs min-h-[40px] shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Install
        </button>
      </div>

      {/* Tools Menu — Clean Hairline List */}
      <section className="space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
          Business Tools
        </div>
        <div className="bg-white border border-borderline rounded-xl divide-y divide-borderline overflow-hidden">
          {toolsMenu.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => navigate(item.page)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-ivory text-left transition min-h-[52px]"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-forest shrink-0" />
                  <div>
                    <span className="text-sm font-semibold text-charcoal">{item.label}</span>
                    <span className="ml-2 text-xs text-charcoal-muted">{item.sub}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-charcoal-subtle" />
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
            Shop Profile
          </div>
          <div className="bg-white border border-borderline rounded-xl p-4 space-y-3">
            <FormField label="Owner Name">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-borderline text-sm font-semibold min-h-[44px]"
              />
            </FormField>
            <FormField label="Business Name">
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-borderline text-sm font-semibold min-h-[44px]"
              />
            </FormField>
            <FormField label="Location">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-borderline text-sm font-semibold min-h-[44px]"
              />
            </FormField>
            <FormField label="Phone">
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-borderline text-sm font-semibold min-h-[44px]"
              />
            </FormField>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              <Save className="w-3.5 h-3.5 text-lime" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Offline Sync & Demo Controls */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-charcoal-muted">
              Offline &amp; Sync
            </div>
            <div className="bg-white border border-borderline rounded-xl p-4 space-y-3">
              <StatusIndicator
                isOnline={isOnline}
                pendingCount={pendingSyncCount}
                isSyncing={isSyncing}
                serverConfigured={serverSyncConfigured}
                onSyncNow={syncNow}
              />

              <dl className="divide-y divide-borderline text-xs">
                <div className="py-2 flex justify-between">
                  <dt className="text-charcoal-muted">Storage</dt>
                  <dd className="font-semibold text-charcoal">IndexedDB</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-charcoal-muted">Pending Queue</dt>
                  <dd className="font-semibold text-charcoal">{pendingSyncCount} items</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-charcoal-muted">Last Synced</dt>
                  <dd className="font-semibold text-charcoal">
                    {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString('en-IN') : 'Never'}
                  </dd>
                </div>
              </dl>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleSimulatedOffline()}
                  className="flex-1 py-2.5 rounded-lg border border-borderline bg-ivory text-xs font-bold min-h-[42px]"
                >
                  {simulatedOffline ? 'Go Online' : 'Test Offline'}
                </button>
                <button
                  type="button"
                  onClick={syncNow}
                  disabled={isSyncing}
                  className="flex-1 py-2.5 rounded-lg bg-forest text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[42px]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={startGuidedDemo}
              className="flex-1 py-2.5 rounded-lg bg-lime-soft border border-lime-dark/40 text-forest font-bold text-xs inline-flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Guided Demo
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="flex-1 py-2.5 rounded-lg border border-red-200 bg-semantic-errorBg text-semantic-error font-bold text-xs inline-flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Demo Data?"
        description="This restores Lakshmi Fresh Vegetables, the 4 Bahi Khata customers, and Sakhi Women's Savings Circle to initial defaults."
        confirmLabel="Reset Data"
        destructive
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
};
