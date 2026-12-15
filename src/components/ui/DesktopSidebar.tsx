import React from 'react';
import {
  BookOpen,
  Camera,
  FileSpreadsheet,
  Globe,
  Home,
  ListOrdered,
  Mic,
  Play,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppPage } from '../../types';
import { useApp } from '../../context/AppContext';
import { Logo } from '../Logo';

interface NavGroup {
  label: string;
  items: {
    page: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Ledger',
    items: [
      { page: 'dashboard', label: 'Home', icon: Home },
      { page: 'voice', label: 'Voice Assistant', icon: Mic },
      { page: 'transactions', label: 'Transactions', icon: ListOrdered },
      { page: 'credit-book', label: 'Customer Book', icon: BookOpen },
    ],
  },
  {
    label: 'Community & Insights',
    items: [
      { page: 'trust-circle', label: 'Trust Circle', icon: Users },
      { page: 'scanner', label: 'Receipt Scanner', icon: Camera },
      { page: 'insights', label: 'Awaaz Insights', icon: Sparkles },
      { page: 'reports', label: 'Reports', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Account',
    items: [
      { page: 'language', label: 'Language', icon: Globe },
      { page: 'settings', label: 'Profile & Settings', icon: Settings },
    ],
  },
];

export const DesktopSidebar: React.FC = () => {
  const { currentPage, navigate, user, guidedDemo, startGuidedDemo } = useApp();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-white border-r border-borderline px-4 py-5 justify-between no-print">
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="text-left w-full px-2 focus:outline-none"
        >
          <Logo size="md" showTagline />
        </button>

        <nav className="space-y-5" aria-label="Desktop sidebar navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-charcoal-muted">
                {group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.page;
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => navigate(item.page)}
                    className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition ${
                      active
                        ? 'bg-forest text-white'
                        : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-lime' : 'text-forest'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-borderline">
        <div className="px-2.5 py-2 border-l-2 border-forest">
          <div className="text-xs font-bold text-charcoal truncate">{user.businessName}</div>
          <div className="text-[11px] text-charcoal-muted truncate">{user.name}</div>
        </div>

        {!guidedDemo.active && (
          <button
            type="button"
            onClick={startGuidedDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-lime-soft hover:bg-lime border border-lime-dark/40 text-forest text-xs font-bold transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            7-Step Demo
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('welcome')}
          className="w-full text-left px-2.5 text-xs font-medium text-charcoal-muted hover:text-forest py-1"
        >
          Welcome &amp; Onboarding →
        </button>
      </div>
    </aside>
  );
};
