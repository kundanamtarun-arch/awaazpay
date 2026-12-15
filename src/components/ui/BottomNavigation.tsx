import React from 'react';
import { Home, ListOrdered, Mic, User, Users } from 'lucide-react';
import { AppPage } from '../../types';
import { useApp } from '../../context/AppContext';

export const BottomNavigation: React.FC = () => {
  const { currentPage, navigate } = useApp();

  const items: {
    page: AppPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isVoice?: boolean;
  }[] = [
    { page: 'dashboard', label: 'Home', icon: Home },
    { page: 'transactions', label: 'Ledger', icon: ListOrdered },
    { page: 'voice', label: 'Voice', icon: Mic, isVoice: true },
    { page: 'trust-circle', label: 'Circle', icon: Users },
    { page: 'settings', label: 'Profile', icon: User },
  ];

  const effectiveActive = (page: AppPage): boolean => {
    if (currentPage === page) return true;
    if (page === 'dashboard' && ['credit-book', 'scanner', 'insights'].includes(currentPage)) {
      return true;
    }
    if (page === 'settings' && ['reports', 'language'].includes(currentPage)) {
      return true;
    }
    return false;
  };

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-borderline px-2 pt-1.5 safe-pb no-print"
      aria-label="Mobile navigation"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 items-end">
        {items.map((item) => {
          const Icon = item.icon;
          const active = effectiveActive(item.page);

          if (item.isVoice) {
            return (
              <div key={item.page} className="flex flex-col items-center -mt-5 pb-1">
                <button
                  type="button"
                  onClick={() => navigate(item.page)}
                  aria-label="Open Voice Assistant"
                  aria-current={active ? 'page' : undefined}
                  className={`w-13 h-13 w-[52px] h-[52px] rounded-full flex items-center justify-center border-4 border-ivory transition active:scale-95 ${
                    active ? 'bg-emerald text-white' : 'bg-forest text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 text-lime" />
                </button>
                <span
                  className={`text-[10px] mt-0.5 tracking-tight ${
                    active ? 'font-bold text-forest' : 'font-medium text-charcoal-muted'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            );
          }

          return (
            <button
              key={item.page}
              type="button"
              onClick={() => navigate(item.page)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 transition min-h-[48px] ${
                active ? 'text-forest' : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span
                className={`text-[10px] mt-1 leading-none ${
                  active ? 'font-bold text-forest' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`mt-1 w-4 h-0.5 rounded-full transition-opacity ${
                  active ? 'bg-forest opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
