import React from 'react';
import { X } from 'lucide-react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  destructive?: boolean;
  children?: React.ReactNode;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  confirmDisabled = false,
  destructive = false,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl border border-borderline shadow-elevated p-5 sm:p-6 space-y-4 animate-fade-in safe-pb">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-charcoal">{title}</h3>
            {description && (
              <p className="text-xs text-charcoal-muted mt-1 leading-relaxed">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-ivory text-charcoal-muted tap-target flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {children}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-borderline bg-white hover:bg-ivory text-charcoal font-semibold text-sm min-h-[46px] transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm min-h-[46px] transition disabled:opacity-40 ${
              destructive
                ? 'bg-semantic-error hover:bg-red-700 text-white'
                : 'bg-forest hover:bg-forest-dark text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
