import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastNotification: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-24 lg:bottom-6 right-3 sm:right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] no-print pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles = {
          success: 'bg-white border-emerald/35 text-charcoal',
          warning: 'bg-turmeric-light border-turmeric text-charcoal',
          info: 'bg-white border-forest/25 text-charcoal',
          error: 'bg-semantic-errorBg border-red-200 text-semantic-error',
        }[toast.type];

        const Icon = {
          success: CheckCircle2,
          warning: AlertTriangle,
          info: Info,
          error: XCircle,
        }[toast.type];

        const iconColor = {
          success: 'text-semantic-success',
          warning: 'text-semantic-warning',
          info: 'text-forest',
          error: 'text-semantic-error',
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl border shadow-elevated px-4 py-3 flex items-start gap-3 animate-fade-in ${styles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs sm:text-sm leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-[11px] sm:text-xs text-charcoal-muted mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg hover:bg-black/5 text-charcoal-muted"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
