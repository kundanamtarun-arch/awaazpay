import { GuidedDemoState, UserProfile } from '../types';
import { createSeedUser } from '../data/seedData';

const KEYS = {
  USER: 'awaazpay_user_v1',
  OFFLINE_SIMULATED: 'awaazpay_offline_sim_v1',
  LAST_SYNCED: 'awaazpay_last_synced_v1',
  DEMO_GUIDE: 'awaazpay_guided_demo_v1',
  EXPORT_CONSENT: 'awaazpay_export_consent_v1',
  INITIALIZED: 'awaazpay_initialized_v1',
};

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    if (!raw) return createSeedUser();
    return { ...createSeedUser(), ...JSON.parse(raw) };
  } catch {
    return createSeedUser();
  }
}

export function saveUserProfile(user: UserProfile): void {
  try {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSimulatedOffline(): boolean {
  try {
    return localStorage.getItem(KEYS.OFFLINE_SIMULATED) === 'true';
  } catch {
    return false;
  }
}

export function saveSimulatedOffline(offline: boolean): void {
  try {
    localStorage.setItem(KEYS.OFFLINE_SIMULATED, String(offline));
  } catch {
    // Ignore
  }
}

export function loadLastSyncedAt(): string | null {
  try {
    return localStorage.getItem(KEYS.LAST_SYNCED);
  } catch {
    return null;
  }
}

export function saveLastSyncedAt(iso: string): void {
  try {
    localStorage.setItem(KEYS.LAST_SYNCED, iso);
  } catch {
    // Ignore
  }
}

export function loadGuidedDemoState(): GuidedDemoState {
  try {
    const raw = localStorage.getItem(KEYS.DEMO_GUIDE);
    if (!raw) {
      return { active: false, currentStep: 1, completedSteps: [] };
    }
    return JSON.parse(raw);
  } catch {
    return { active: false, currentStep: 1, completedSteps: [] };
  }
}

export function saveGuidedDemoState(state: GuidedDemoState): void {
  try {
    localStorage.setItem(KEYS.DEMO_GUIDE, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function isStorageInitialized(): boolean {
  try {
    return localStorage.getItem(KEYS.INITIALIZED) === 'true';
  } catch {
    return false;
  }
}

export function markStorageInitialized(val: boolean): void {
  try {
    if (val) {
      localStorage.setItem(KEYS.INITIALIZED, 'true');
    } else {
      localStorage.removeItem(KEYS.INITIALIZED);
    }
  } catch {
    // Ignore
  }
}

export function clearLocalStorageSession(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}
