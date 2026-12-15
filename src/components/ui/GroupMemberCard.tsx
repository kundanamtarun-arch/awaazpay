import React from 'react';
import { TrustMember } from '../../types';

interface GroupMemberCardProps {
  member: TrustMember;
  onRepayClick?: (member: TrustMember) => void;
}

export const GroupMemberCard: React.FC<GroupMemberCardProps> = ({ member, onRepayClick }) => {
  const initial = member.name.trim().charAt(0).toUpperCase() || 'M';

  const statusText =
    member.outstandingLoan === 0
      ? { label: 'No active loan', cls: 'text-semantic-success' }
      : member.repaymentStatus === 'on_track'
        ? { label: `₹${member.outstandingLoan.toLocaleString('en-IN')} on track`, cls: 'text-semantic-info' }
        : { label: `₹${member.outstandingLoan.toLocaleString('en-IN')} due`, cls: 'text-semantic-warning' };

  return (
    <div className="py-3.5 px-1 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-forest-soft text-forest font-bold text-xs flex items-center justify-center shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm text-charcoal truncate">{member.name}</h3>
            <span className="text-[10px] font-semibold text-charcoal-muted uppercase tracking-wider">
              {member.role}
            </span>
          </div>
          <div className="text-xs text-charcoal-muted mt-0.5">
            {member.phoneMasked} · {member.monthsContributed} months ·{' '}
            <span className={`font-semibold ${statusText.cls}`}>{statusText.label}</span>
          </div>
        </div>
      </div>

      <div className="text-right shrink-0 space-y-1">
        <div className="text-sm font-bold text-forest tabular-nums">
          ₹{member.totalSavings.toLocaleString('en-IN')}
        </div>
        {member.outstandingLoan > 0 && onRepayClick && (
          <button
            type="button"
            onClick={() => onRepayClick(member)}
            className="text-[11px] font-bold text-forest underline hover:text-forest-dark"
          >
            Repay
          </button>
        )}
      </div>
    </div>
  );
};
