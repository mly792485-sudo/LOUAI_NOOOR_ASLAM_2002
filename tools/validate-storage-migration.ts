class MemoryLocalStorage {
  private readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}

const localStorage = new MemoryLocalStorage();
(globalThis as { window?: unknown }).window = { localStorage };

const storage = await import('../src/utils/safeStorage');
const failures: string[] = [];
const assert = (condition: boolean, message: string) => { if (!condition) failures.push(message); };

storage.clearAllAppData();
localStorage.setItem('noor_settings', JSON.stringify({ profile: 'legacy-device' }));
localStorage.setItem('noor_quran_bookmark', JSON.stringify({ surah: 2, ayah: 10 }));
assert(storage.hasLegacyUserData(), 'لم يكتشف الاختبار بيانات الإصدار القديم.');

storage.setActiveUser('uid-correct-account');
const result = storage.claimLegacyUserData();
assert(result.migrated === 2 && result.skipped === 0, 'لم تُنقل عناصر النسخة القديمة المتاحة بالكامل.');
assert(JSON.parse(storage.safeStorage.getItem('noor_settings') || '{}').profile === 'legacy-device', 'لم تصل الإعدادات القديمة إلى uid الصحيح.');
assert(storage.safeStorage.getItem('noor_quran_bookmark') !== null, 'لم تصل علامة المصحف القديمة إلى uid الصحيح.');
assert(!storage.hasLegacyUserData(), 'بقيت بيانات قديمة بعد نقلها بنجاح.');

const output = { passed: failures.length === 0, failures, checks: { migrated: result.migrated, skipped: result.skipped } };
console.log(JSON.stringify(output, null, 2));
if (failures.length) process.exit(1);
