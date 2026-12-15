import React from 'react';
import { Mic, ShieldCheck, Users } from 'lucide-react';

/**
 * Minimal geometric product emblem inspired by sound waves, organized ledgers,
 * digital trust, and community — avoiding AI robot or generic cartoon tropes.
 */
export const BrandMarkIllustration: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl border border-borderline shadow-card p-5 sm:p-6 space-y-5 max-w-md mx-auto w-full">
      {/* Sound-wave to ledger preview */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-borderline">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-forest flex items-center justify-center shrink-0">
            <Mic className="w-5 h-5 text-turmeric" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-charcoal-muted">Voice Entry</div>
            <div className="text-sm font-bold text-charcoal">
              &ldquo;Sold vegetables ₹1,500&rdquo;
            </div>
          </div>
        </div>

        {/* Crisp minimal soundwave bars */}
        <div className="flex items-center gap-1 h-7 shrink-0" aria-hidden="true">
          {[14, 24, 18, 26, 12].map((h, i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-emerald"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </div>

      {/* Organized Financial Record Preview */}
      <div className="rounded-2xl bg-cream p-4 border border-borderline space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-charcoal-muted">Recorded Instantly</span>
          <span className="px-2 py-0.5 rounded-full bg-mint text-forest text-[11px] font-bold">
            +₹1,500 Income
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-xl bg-white p-2.5 border border-borderline">
            <div className="text-[10px] text-charcoal-muted">Sales</div>
            <div className="text-xs font-bold text-forest tabular-nums mt-0.5">₹1,500</div>
          </div>
          <div className="rounded-xl bg-white p-2.5 border border-borderline">
            <div className="text-[10px] text-charcoal-muted">Bahi Khata</div>
            <div className="text-xs font-bold text-charcoal tabular-nums mt-0.5">₹3,150</div>
          </div>
          <div className="rounded-xl bg-white p-2.5 border border-borderline">
            <div className="text-[10px] text-charcoal-muted">SHG Pool</div>
            <div className="text-xs font-bold text-emerald-dark tabular-nums mt-0.5">₹32,000</div>
          </div>
        </div>
      </div>

      {/* Trust & Community row */}
      <div className="flex items-center justify-between text-xs text-charcoal-muted pt-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
          <ShieldCheck className="w-4 h-4 text-emerald" />
          Offline-first on device
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
          <Users className="w-4 h-4 text-forest" />
          Built for SHGs &amp; Shops
        </span>
      </div>
    </div>
  );
};
