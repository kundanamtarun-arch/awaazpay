import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="border-y border-borderline py-10 px-4 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-ivory-muted flex items-center justify-center text-forest">
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1 max-w-xs">
        <h3 className="text-sm font-bold text-charcoal">{title}</h3>
        <p className="text-xs text-charcoal-muted leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 px-4 py-2.5 rounded-lg bg-forest hover:bg-forest-dark text-white text-xs font-bold transition min-h-[42px]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="space-y-4 animate-pulse" aria-hidden="true">
      <div className="h-32 rounded-xl bg-ivory-muted" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="py-3 border-b border-borderline flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-ivory-muted shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/3 bg-ivory-muted rounded" />
            <div className="h-2.5 w-1/3 bg-ivory-muted rounded" />
          </div>
          <div className="h-4 w-14 bg-ivory-muted rounded" />
        </div>
      ))}
    </div>
  );
};
