/**
 * MediTrust AI - Application-Specific Authentication Storage & Session Isolation Layer
 * 
 * Provides isolated storage keys, session integrity validation, and origin-scoped
 * session management to prevent session crossover between multiple localhost applications.
 */

export const MEDITRUST_APP_ID = 'meditrust-ai';

// Application-Specific LocalStorage Keys (strictly namespaced)
export const STORAGE_KEYS = {
  SESSION: 'meditrust_ai_auth_session',
  USER: 'meditrust_ai_auth_user',
  ROLE: 'meditrust_ai_auth_role',
  assessmentKey: (email: string) => `meditrust_ai_assessment_${email.toLowerCase().trim()}`,
  predictionsKey: (email: string) => `meditrust_ai_predictions_${email.toLowerCase().trim()}`,
  historyKey: (email: string) => `meditrust_ai_history_${email.toLowerCase().trim()}`,
  recordsKey: (email: string) => `meditrust_ai_records_${email.toLowerCase().trim()}`,
  remindersKey: (email: string) => `meditrust_ai_reminders_${email.toLowerCase().trim()}`,
  notificationsKey: (email: string) => `meditrust_ai_notifications_${email.toLowerCase().trim()}`,
} as const;

export interface MeditrustSession {
  appId: string;
  uid: string;
  email: string;
  role?: string;
  origin: string;
  timestamp: number;
  lastActive: number;
}

/**
 * Save an active session specifically for MediTrust AI
 */
export function saveMeditrustSession(data: {
  uid: string;
  email: string;
  role?: string;
}): MeditrustSession {
  const session: MeditrustSession = {
    appId: MEDITRUST_APP_ID,
    uid: data.uid,
    email: data.email.toLowerCase().trim(),
    role: data.role || 'user',
    origin: typeof window !== 'undefined' ? window.location.origin : '',
    timestamp: Date.now(),
    lastActive: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    if (data.role) {
      localStorage.setItem(STORAGE_KEYS.ROLE, data.role);
    }
  } catch (e) {
    console.warn('[MediTrust AI] Failed to write session to localStorage:', e);
  }

  return session;
}

/**
 * Retrieve the current MediTrust AI session if present and valid
 */
export function getMeditrustSession(): MeditrustSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const parsed: MeditrustSession = JSON.parse(raw);
    
    // Ensure the session was created for this specific application
    if (parsed && parsed.appId === MEDITRUST_APP_ID && parsed.uid) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Update the last active timestamp on the active session
 */
export function touchMeditrustSession(): void {
  try {
    const current = getMeditrustSession();
    if (current) {
      current.lastActive = Date.now();
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(current));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Verify whether an active Firebase user corresponds to this application's session
 */
export function isMeditrustSessionValid(firebaseUid?: string | null): boolean {
  if (!firebaseUid) return false;
  const session = getMeditrustSession();
  if (!session) return false;
  return session.appId === MEDITRUST_APP_ID && session.uid === firebaseUid;
}

/**
 * Save cached user profile
 */
export function saveMeditrustCachedUser<T = unknown>(userProfile: T): void {
  try {
    if (userProfile) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userProfile));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Get cached user profile
 */
export function getMeditrustCachedUser<T = unknown>(): T | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/**
 * Completely clear the MediTrust AI authentication session
 */
export function clearMeditrustSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
  } catch (e) {
    console.warn('[MediTrust AI] Failed to clear session from localStorage:', e);
  }
}

/**
 * Migrate legacy data (e.g. from 'medi_*' keys) to 'meditrust_ai_*' namespace on startup
 */
export function migrateLegacyStorageKeys(): void {
  if (typeof window === 'undefined') return;

  try {
    // User-specific keys migration
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      if (key.startsWith('medi_assessment_')) {
        const email = key.replace('medi_assessment_', '');
        const newKey = STORAGE_KEYS.assessmentKey(email);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) || '');
        }
      } else if (key.startsWith('medi_predictions_')) {
        const email = key.replace('medi_predictions_', '');
        const newKey = STORAGE_KEYS.predictionsKey(email);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) || '');
        }
      } else if (key.startsWith('medi_history_')) {
        const email = key.replace('medi_history_', '');
        const newKey = STORAGE_KEYS.historyKey(email);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) || '');
        }
      } else if (key.startsWith('medi_reminders_')) {
        const email = key.replace('medi_reminders_', '');
        const newKey = STORAGE_KEYS.remindersKey(email);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) || '');
        }
      } else if (key.startsWith('medi_notifications_')) {
        const email = key.replace('medi_notifications_', '');
        const newKey = STORAGE_KEYS.notificationsKey(email);
        if (!localStorage.getItem(newKey)) {
          localStorage.setItem(newKey, localStorage.getItem(key) || '');
        }
      }
    }
  } catch (e) {
    console.warn('[MediTrust AI] Legacy storage migration notice:', e);
  }
}
