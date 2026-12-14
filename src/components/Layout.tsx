import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Camera,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  Globe,
  Home,
  LayoutGrid,
  ListOrdered,
  Menu,
  Mic,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage } from '../types';
import { Logo } from './Logo';
import { GuidedDemoBar } from './GuidedDemoBar';
import { getLanguageConfig } from '../data/languages';

interface NavItem {
  page: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { page: 'dashboard', label: 'Dashboard', icon: Home },
  { page: 'voice', label: 'Awaaz Voice', icon: Mic },
  { page: 'transactions', label: 'Transactions', icon: ListOrdered },
  { page: 'credit-book', label: 'Credit Book', icon: BookOpen },
  { page: 'scanner', label: 'Receipt Scan', icon: Camera },
  { page: 'insights', label: 'AI Insights', icon: Sparkles },
  { page: 'trust-circle', label: 'Trust Circle', icon: Users },
  { page: 'reports', label: 'Reports', icon: FileSpreadsheet },
];

const SECONDARY_NAV: NavItem[] = [
  { page: 'language', label: 'Language', icon: Globe },
  { page: 'settings', label: 'Profile & Settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPage,
    navigate,
    user,
    isOnline,
    simulatedOffline,
    toggleSimulatedOffline,
    pendingSyncCount,
    isSyncing,
    syncNow,
    guidedDemo,
    startGuidedDemo,
  } = useApp();

  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const langConfig = getLanguageConfig(user.language);

  const renderStatusPill = () => {
    if (!isOnline) {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-turmeric-light border border-turmeric text-charcoal text-xs font-bold">
          <CloudOff className="w-3.5 h-3.5 text-turmeric-dark" />
          <span>Offline — Saved on Device</span>
          {pendingSyncCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-charcoal text-white text-[10px]">
              {pendingSyncCount}
            </span>
          )}
        </div>
      );
    }

    if (pendingSyncCount > 0) {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>Sync Pending — {pendingSyncCount} waiting</span>
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-light border border-emerald/30 text-forest text-xs font-bold">
        <Cloud className="w-3.5 h-3.5 text-emerald" />
        <span>Online — Synced</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <GuidedDemoBar />

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-borderline px-4 py-5 justify-between no-print">
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="text-left w-full px-2 focus:outline-none"
            >
              <Logo size="md" showTagline />
            </button>

            {/* Business badge */}
            <div className="rounded-2xl bg-cream p-3.5 border border-borderline">
              <div className="text-xs font-semibold text-charcoal-muted">Active Business</div>
              <div className="font-extrabold text-sm text-charcoal truncate mt-0.5">
                {user.businessName}
              </div>
              <div className="text-xs text-forest font-medium mt-0.5 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
                {user.name} · {langConfig.nativeName}
              </div>
            </div>

            <nav className="space-y-1" aria-label="Main navigation">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => navigate(item.page)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? 'bg-forest text-white shadow-sm'
                        : 'text-charcoal hover:bg-cream-muted'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-turmeric' : 'text-forest'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-borderline space-y-1">
                {SECONDARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = currentPage === item.page;
                  return (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => navigate(item.page)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                        active
                          ? 'bg-forest text-white shadow-sm'
                          : 'text-charcoal hover:bg-cream-muted'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-turmeric' : 'text-forest'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-borderline">
            {!guidedDemo.active && (
              <button
                type="button"
                onClick={startGuidedDemo}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-turmeric-light hover:bg-turmeric/40 border border-turmeric text-charcoal text-xs font-extrabold transition"
              >
                <BarChart3 className="w-4 h-4 text-forest" />
                Launch 7-Step Live Demo
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('welcome')}
              className="w-full text-center text-xs font-semibold text-charcoal-muted hover:text-forest py-1"
            >
              View Welcome Landing Page
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur border-b border-borderline px-4 sm:px-6 py-3 no-print">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="focus:outline-none"
                >
                  <Logo size="sm" />
                </button>
              </div>

              <div className="hidden lg:flex items-center gap-2 text-sm font-semibold text-charcoal-muted">
                <span>{user.location}</span>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => navigate('language')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-borderline hover:border-forest text-charcoal text-xs font-bold"
                >
                  <Globe className="w-3.5 h-3.5 text-forest" />
                  {langConfig.nativeName}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                {renderStatusPill()}

                <button
                  type="button"
                  onClick={() => toggleSimulatedOffline()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                    simulatedOffline
                      ? 'bg-charcoal text-white border-charcoal'
                      : 'bg-white text-charcoal border-borderline hover:bg-cream-muted'
                  }`}
                  title="Simulate switching internet off/on for offline-first demo"
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {simulatedOffline ? 'Go Online' : 'Offline Demo'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={syncNow}
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-borderline hover:border-forest text-forest text-xs font-bold transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Sync Now</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('voice')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-forest hover:bg-forest-dark text-white text-xs font-bold shadow-sm transition"
                >
                  <Mic className="w-3.5 h-3.5 text-turmeric" />
                  <span>Speak</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-6 py-5 pb-24 lg:pb-8">
            <div className="max-w-6xl mx-auto">{children}</div>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-borderline px-2 py-1.5 flex items-center justify-around no-print"
        aria-label="Mobile bottom navigation"
      >
        {[
          { page: 'dashboard' as AppPage, label: 'Home', icon: Home },
          { page: 'credit-book' as AppPage, label: 'Khata', icon: BookOpen },
          { page: 'voice' as AppPage, label: 'Awaaz', icon: Mic, featured: true },
          { page: 'trust-circle' as AppPage, label: 'Circle', icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.page;
          if (item.featured) {
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  navigate(item.page);
                }}
                className={`flex flex-col items-center justify-center -mt-4 px-4 py-2 rounded-2xl shadow-soft transition ${
                  active ? 'bg-emerald text-white' : 'bg-forest text-white'
                }`}
              >
                <Icon className="w-5 h-5 text-turmeric" />
                <span className="text-[11px] font-bold mt-0.5">{item.label}</span>
              </button>
            );
          }
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                navigate(item.page);
              }}
              className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition ${
                active ? 'text-forest font-bold' : 'text-charcoal-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] mt-0.5">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen((o) => !o)}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl ${
            mobileMoreOpen ? 'text-forest font-bold' : 'text-charcoal-muted'
          }`}
        >
          {mobileMoreOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          <span className="text-[11px] mt-0.5">More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/40 flex items-end pb-16 no-print">
          <div className="bg-white w-full rounded-t-3xl p-5 space-y-4 border-t border-borderline">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-charcoal">
                <LayoutGrid className="w-5 h-5 text-forest" />
                All AwaazPay Tools
              </div>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="p-1.5 rounded-lg bg-cream-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => {
                      navigate(item.page);
                      setMobileMoreOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left text-sm font-bold ${
                      active
                        ? 'bg-forest text-white border-forest'
                        : 'bg-cream text-charcoal border-borderline'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-turmeric' : 'text-forest'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            {!guidedDemo.active && (
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  startGuidedDemo();
                }}
                className="w-full py-3 rounded-2xl bg-turmeric text-charcoal font-extrabold text-sm"
              >
                Start 7-Step Guided Live Demo
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
