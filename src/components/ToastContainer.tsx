import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles = {
          success: 'bg-white border-emerald/40 text-charcoal',
          warning: 'bg-turmeric-light border-turmeric text-charcoal',
          info: 'bg-white border-forest/30 text-charcoal',
          error: 'bg-red-50 border-red-300 text-red-900',
        }[toast.type];

        const Icon = {
          success: CheckCircle2,
          warning: AlertTriangle,
          info: Info,
          error: XCircle,
        }[toast.type];

        const iconColor = {
          success: 'text-emerald',
          warning: 'text-turmeric-dark',
          info: 'text-forest',
          error: 'text-red-600',
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`rounded-2xl border shadow-soft px-4 py-3 flex items-start gap-3 transition-all ${styles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-charcoal-muted mt-0.5 leading-relaxed">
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
