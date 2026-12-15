import React from 'react';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react';

interface StatusIndicatorProps {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  serverConfigured: boolean;
  onSyncNow?: () => void;
  compact?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  isOnline,
  pendingCount,
  isSyncing,
  serverConfigured,
  onSyncNow,
  compact = false,
}) => {
  if (!isOnline) {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-semantic-warningBg text-semantic-warning text-[11px] font-semibold"
        role="status"
      >
        <CloudOff className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">
          {compact
            ? `Offline${pendingCount > 0 ? ` (${pendingCount})` : ''}`
            : "You're offline. Your records are saved on this device."}
        </span>
      </div>
    );
  }

  if (pendingCount > 0) {
    return (
      <button
        type="button"
        onClick={onSyncNow}
        disabled={isSyncing}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-semantic-infoBg text-semantic-info text-[11px] font-semibold hover:bg-blue-100/70 transition"
        role="status"
      >
        <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
        <span className="truncate">
          {isSyncing
            ? 'Syncing...'
            : `${pendingCount} waiting to sync · Sync Now`}
        </span>
      </button>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-light text-forest text-[11px] font-semibold"
      role="status"
    >
      <Cloud className="w-3.5 h-3.5 shrink-0 text-emerald" />
      <span className="truncate">
        {compact
          ? serverConfigured
            ? 'Synced'
            : 'Saved on device'
          : serverConfigured
            ? 'All records synced.'
            : 'All records saved on device.'}
      </span>
    </div>
  );
};
