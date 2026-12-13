/**
 * تخزين محلي آمن لتطبيق نور الإسلام.
 *
 * لا يعتمد هذا التخزين على حساب أو uid. تبقى مفاتيح الإصدارات السابقة
 * قابلة للقراءة حتى لا تضيع المفضلة والعلامات المرجعية والتقدم والإعدادات.
 */

const memoryStore: Record<string, string> = {};

const readRaw = (key: string): string | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const value = window.localStorage.getItem(key);
      if (value !== null) return value;
    }
  } catch {
    // استخدم الذاكرة عند منع localStorage.
  }
  return memoryStore[key] ?? null;
};

const writeRaw = (key: string, value: string): void => {
  memoryStore[key] = value;
  try {
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, value);
  } catch {
    // تبقى النسخة الموجودة في الذاكرة متاحة أثناء الجلسة.
  }
};

const removeRaw = (key: string): void => {
  delete memoryStore[key];
  try {
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem(key);
  } catch {
    // تجاهل فشل التنظيف.
  }
};

const listKeys = (): string[] => {
  const keys = new Set(Object.keys(memoryStore));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key) keys.add(key);
      }
    }
  } catch {
    // مفاتيح الذاكرة كافية عند تعذر قراءة localStorage.
  }
  return [...keys];
};

/**
 * يقرأ المفتاح المحلي الحالي، ثم يقرأ نسخة المساحة القديمة إن وجدت.
 * لا تُحذف النسخ القديمة تلقائياً حتى يبقى الرجوع آمناً.
 */
const readCompatible = (key: string): string | null => {
  const current = readRaw(key);
  if (current !== null) return current;
  const legacyPrefixes = ['noor_scope_guest:', 'noor_scope_'];
  for (const prefix of legacyPrefixes) {
    const legacy = listKeys().find((candidate) => candidate === `${prefix}${key}` || (prefix === 'noor_scope_' && candidate.endsWith(`:${key}`)));
    if (legacy) {
      const value = readRaw(legacy);
      if (value !== null) {
        writeRaw(key, value);
        return value;
      }
    }
  }
  return null;
};

/** حذف بيانات التطبيق محلياً فقط، ولا يتصل بأي خدمة خارجية. */
export const clearAllAppData = (): void => {
  for (const key of listKeys()) {
    if ((key.startsWith('noor_') || key.startsWith('tasbih_') || key.startsWith('prayer_') || key.startsWith('daily_'))) {
      removeRaw(key);
    }
  }
};

export const safeStorage = {
  getItem: (key: string): string | null => readCompatible(key),
  setItem: (key: string, value: string): void => writeRaw(key, value),
  removeItem: (key: string): void => removeRaw(key),
  clear: (): void => clearAllAppData(),
};
