import React, { useState } from 'react';
import { Bell, Globe, User, Wifi, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLanguageConfig } from '../../data/languages';
import { StatusIndicator } from './StatusIndicator';
import { Logo } from '../Logo';

export const AppHeader: React.FC = () => {
  const {
    user,
    isOnline,
    simulatedOffline,
    toggleSimulatedOffline,
    pendingSyncCount,
    isSyncing,
    serverSyncConfigured,
    syncNow,
    navigate,
    customers,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const langConfig = getLanguageConfig(user.language);
  const unpaidCount = customers.filter((c) => c.outstandingBalance > 0 && c.amountRepaid === 0).length;

  return (
    <header className="sticky top-0 z-30 bg-ivory/95 backdrop-blur border-b border-borderline px-4 sm:px-6 py-3 safe-pt no-print">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        {/* Mobile TOP: AwaazPay wordmark on the left */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="focus:outline-none"
            aria-label="Go to Home"
          >
            <Logo size="sm" />
          </button>
          {!isOnline && (
            <span className="px-2 py-0.5 rounded bg-semantic-warningBg text-semantic-warning text-[10px] font-bold">
              Offline
            </span>
          )}
        </div>

        {/* Desktop: Compact Business Context */}
        <div className="hidden lg:flex items-center gap-3 min-w-0">
          <span className="text-xs font-semibold text-charcoal">{user.businessName}</span>
          <span className="text-charcoal-subtle">·</span>
          <span className="text-xs text-charcoal-muted">{user.location}</span>
        </div>

        {/* Right Actions: Status, Offline Demo toggle, Notification & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:block">
            <StatusIndicator
              isOnline={isOnline}
              pendingCount={pendingSyncCount}
              isSyncing={isSyncing}
              serverConfigured={serverSyncConfigured}
              onSyncNow={syncNow}
              compact
            />
          </div>

          <button
            type="button"
            onClick={() => toggleSimulatedOffline()}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border transition min-h-[40px] ${
              simulatedOffline
                ? 'bg-charcoal text-white border-charcoal'
                : 'bg-white text-charcoal border-borderline hover:bg-ivory-muted'
            }`}
            title={simulatedOffline ? 'Go Online' : 'Test Offline Mode'}
            aria-label={simulatedOffline ? 'Go online' : 'Simulate offline mode'}
          >
            {simulatedOffline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">
              {simulatedOffline ? 'Go Online' : 'Offline Test'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('language')}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white border border-borderline hover:border-forest text-xs font-semibold text-charcoal min-h-[40px]"
            aria-label="Language"
          >
            <Globe className="w-3.5 h-3.5 text-forest" />
            <span>{langConfig.nativeName}</span>
          </button>

          {/* Notification Icon */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative w-10 h-10 rounded-lg bg-white border border-borderline hover:bg-ivory-muted flex items-center justify-center text-charcoal"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {(pendingSyncCount > 0 || unpaidCount > 0) && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-borderline shadow-elevated p-4 space-y-3 z-50 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal-muted">
                    Status &amp; Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-forest"
                  >
                    Close
                  </button>
                </div>

                <StatusIndicator
                  isOnline={isOnline}
                  pendingCount={pendingSyncCount}
                  isSyncing={isSyncing}
                  serverConfigured={serverSyncConfigured}
                  onSyncNow={() => {
                    syncNow();
                    setNotifOpen(false);
                  }}
                />

                {unpaidCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('credit-book');
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-ivory hover:bg-ivory-muted border border-borderline text-xs"
                  >
                    <div className="font-semibold text-charcoal">
                      {unpaidCount} customers have pending credit
                    </div>
                    <div className="text-charcoal-muted mt-0.5">Open Bahi Khata →</div>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile Icon */}
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="w-10 h-10 rounded-lg bg-forest text-white flex items-center justify-center hover:bg-forest-dark transition"
            aria-label="Profile and settings"
          >
            <User className="w-4 h-4 text-lime" />
          </button>
        </div>
      </div>
    </header>
  );
};
