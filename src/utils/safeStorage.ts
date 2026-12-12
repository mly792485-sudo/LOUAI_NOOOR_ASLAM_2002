/**
 * Safe localStorage wrapper with per-user namespaces and an in-memory fallback.
 *
 * User data is stored under a namespace derived from the authenticated Firebase uid.
 * Guest data remains isolated in its own namespace and is never implicitly uploaded
 * to a newly authenticated account.
 */

const memoryStore: Record<string, string> = {};
const ACTIVE_UID_KEY = 'noor_active_user_uid';
const LEGACY_MIGRATION_JOURNAL_KEY = 'noor_legacy_migration_journal';
const GUEST_SCOPE = 'guest';
const LEGACY_USER_KEYS = [
  'noor_settings', 'noor_mushaf_last_page', 'noor_quran_bookmark', 'noor_quran_fav_ayahs',
  'noor_favorite_azkar_ids', 'azkar_favorites', 'noor_library_favorites', 'khatma_current_page',
  'khatma_history', 'khatma_target_pages_per_day', 'khatma_target_days', 'tasbih_current_count',
  'tasbih_completed_rounds', 'tasbih_daily_history', 'tasbih_dhikr_list', 'tasbih_total_all_time',
  'noor_quick_tasbih_count', 'noor_quiz_points', 'noor_challenges_done', 'noor_hifz_progress',
] as const;
let activeUserId: string | null = null;
let scopeInitialised = false;

const readRaw = (key: string): string | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage.getItem(key);
  } catch {
    // Fall back to memory below.
  }
  return memoryStore[key] ?? null;
};

const writeRaw = (key: string, value: string): void => {
  memoryStore[key] = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, value);
  } catch {
    // Memory storage remains available when localStorage is blocked.
  }
};

const removeRaw = (key: string): void => {
  delete memoryStore[key];
  try {
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem(key);
  } catch {
    // Ignore storage cleanup failures.
  }
};

const ensureScope = (): void => {
  if (scopeInitialised) return;
  scopeInitialised = true;
  const persistedUid = readRaw(ACTIVE_UID_KEY);
  activeUserId = persistedUid?.trim() || null;
};

const encodeScope = (uid: string): string => encodeURIComponent(uid).replace(/%/g, '_');
const scopePrefix = (scope: string): string => `noor_scope_${scope}:`;
const currentPrefix = (): string => scopePrefix(activeUserId ? encodeScope(activeUserId) : GUEST_SCOPE);
const scopedKey = (key: string): string => `${currentPrefix()}${key}`;

const listScopedKeys = (prefix: string): string[] => {
  const keys = new Set<string>();
  Object.keys(memoryStore).forEach((key) => { if (key.startsWith(prefix)) keys.add(key); });
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key?.startsWith(prefix)) keys.add(key);
      }
    }
  } catch {
    // Memory keys were already collected.
  }
  return [...keys];
};

export const getActiveUserId = (): string | null => {
  ensureScope();
  return activeUserId;
};

/** Switch the active namespace. Returns true when the namespace changed. */
export const setActiveUser = (uid: string | null, options: { notify?: boolean; forceNotify?: boolean } = {}): boolean => {
  ensureScope();
  const nextUserId = uid?.trim() || null;
  if (activeUserId === nextUserId && !options.forceNotify) return false;
  if (activeUserId === nextUserId) {
    if (options.notify !== false && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('noor-storage-scope-changed', { detail: { uid: activeUserId } }));
    }
    return true;
  }
  activeUserId = nextUserId;
  scopeInitialised = true;
  if (activeUserId) writeRaw(ACTIVE_UID_KEY, activeUserId);
  else removeRaw(ACTIVE_UID_KEY);
  try {
    if (options.notify !== false && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('noor-storage-scope-changed', { detail: { uid: activeUserId } }));
    }
  } catch {
    // Scope changes still apply when CustomEvent is unavailable in a test runtime.
  }
  return true;
};

/** Remove only the active user's data; never clear other user namespaces. */
export const clearActiveUserData = (): void => {
  ensureScope();
  const prefix = currentPrefix();
  for (const key of listScopedKeys(prefix)) removeRaw(key);
};

/** Remove one account namespace without changing the currently displayed account. */
export const clearUserData = (uid: string): void => {
  const prefix = scopePrefix(encodeScope(uid.trim()));
  for (const key of listScopedKeys(prefix)) removeRaw(key);
};

/** Detect data written by versions that predated per-user storage namespaces. */
export const hasLegacyUserData = (): boolean => LEGACY_USER_KEYS.some((key) => readRaw(key) !== null);

/**
 * Move legacy unscoped data into the currently authenticated user's namespace.
 * Existing account-scoped values always win; no data is overwritten implicitly.
 */
export const claimLegacyUserData = (): { migrated: number; skipped: number } => {
  ensureScope();
  if (!activeUserId) throw new Error('يجب تسجيل الدخول قبل استعادة بيانات الجهاز القديمة.');
  let entries: Array<[string, string]> = [];
  const journal = readRaw(LEGACY_MIGRATION_JOURNAL_KEY);
  if (journal) {
    try {
      const parsed = JSON.parse(journal) as { uid?: string; entries?: Array<[string, string]> };
      if (parsed.uid && parsed.uid !== activeUserId) {
        throw new Error('يوجد ترحيل بيانات قديم مرتبط بحساب آخر. سجّل الدخول بالحساب الأصلي لإكماله.');
      }
      entries = Array.isArray(parsed.entries) ? parsed.entries.filter((entry) => Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string') : [];
    } catch (error) {
      if (error instanceof Error && error.message.includes('مرتبط بحساب آخر')) throw error;
      removeRaw(LEGACY_MIGRATION_JOURNAL_KEY);
    }
  }
  if (entries.length === 0) {
    entries = LEGACY_USER_KEYS.flatMap((key) => {
      const value = readRaw(key);
      return value === null ? [] : [[key, value] as [string, string]];
    });
  }
  if (entries.length === 0) return { migrated: 0, skipped: 0 };
  // Write a recovery journal before touching legacy keys. A later launch can
  // finish this exact set if the process is killed midway through the move.
  writeRaw(LEGACY_MIGRATION_JOURNAL_KEY, JSON.stringify({ version: 1, uid: activeUserId, entries }));
  let migrated = 0;
  let skipped = 0;
  for (const [key, legacyValue] of entries) {
    if (readRaw(scopedKey(key)) === null) {
      writeRaw(scopedKey(key), legacyValue);
      removeRaw(key);
      migrated += 1;
    } else {
      skipped += 1;
      removeRaw(key);
    }
  }
  removeRaw(LEGACY_MIGRATION_JOURNAL_KEY);
  return { migrated, skipped };
};

/** Remove all app namespaces. Intended only for explicit local-data reset flows. */
export const clearAllAppData = (): void => {
  const prefixes = [scopePrefix(GUEST_SCOPE), ...listScopedKeys('noor_scope_').map((key) => key.slice(0, key.indexOf(':') + 1))];
  for (const prefix of new Set(prefixes)) {
    for (const key of listScopedKeys(prefix)) removeRaw(key);
  }
  removeRaw(ACTIVE_UID_KEY);
  activeUserId = null;
  scopeInitialised = true;
};

export const safeStorage = {
  getItem: (key: string): string | null => {
    ensureScope();
    const value = readRaw(key === ACTIVE_UID_KEY ? key : scopedKey(key));
    // Read-only compatibility for data created by older versions while still in guest mode.
    if (value === null && !activeUserId && key !== ACTIVE_UID_KEY) return readRaw(key);
    return value;
  },

  setItem: (key: string, value: string): void => {
    ensureScope();
    writeRaw(key === ACTIVE_UID_KEY ? key : scopedKey(key), value);
  },

  removeItem: (key: string): void => {
    ensureScope();
    removeRaw(key === ACTIVE_UID_KEY ? key : scopedKey(key));
  },

  /** Legacy full clear is retained for compatibility; new account flows use clearActiveUserData. */
  clear: (): void => clearAllAppData(),
};
