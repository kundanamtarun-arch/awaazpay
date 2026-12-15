import React from 'react';

interface SavingsProgressProps {
  current: number;
  target: number;
  label: string;
  sublabel?: string;
}

export const SavingsProgress: React.FC<SavingsProgressProps> = ({
  current,
  target,
  label,
  sublabel,
}) => {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-charcoal">{label}</div>
          {sublabel && <div className="text-[11px] text-charcoal-muted">{sublabel}</div>}
        </div>
        <div className="text-xs font-bold text-forest tabular-nums">
          ₹{current.toLocaleString('en-IN')}{' '}
          <span className="font-normal text-charcoal-muted">
            / ₹{target.toLocaleString('en-IN')} ({pct}%)
          </span>
        </div>
      </div>
      <div className="h-2.5 rounded-full bg-cream-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
