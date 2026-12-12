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
const uid = 'uid-interrupted-migration';
const first = JSON.stringify({ profile: 'legacy' });
const second = JSON.stringify({ surah: 18, ayah: 10 });
localStorage.setItem('noor_settings', first);
localStorage.setItem('noor_quran_bookmark', second);
storage.setActiveUser(uid);
// Simulate an app kill after the first entry was already written to the target.
localStorage.setItem(`noor_scope_${uid}:noor_settings`, first);
localStorage.setItem('noor_legacy_migration_journal', JSON.stringify({
  version: 1,
  uid,
  entries: [['noor_settings', first], ['noor_quran_bookmark', second]],
}));

const resumed = storage.claimLegacyUserData();
assert(resumed.skipped === 1 && resumed.migrated === 1, 'لم يستكمل الترحيل المرحلي بعد الانقطاع بالشكل المتوقع.');
assert(storage.safeStorage.getItem('noor_settings') === first, 'تغيرت قيمة الإعدادات أثناء استكمال الترحيل.');
assert(storage.safeStorage.getItem('noor_quran_bookmark') === second, 'فُقدت علامة المصحف بعد استكمال الترحيل.');
assert(!storage.hasLegacyUserData(), 'بقيت مفاتيح قديمة بعد اكتمال الاستئناف.');

const retried = storage.claimLegacyUserData();
assert(retried.migrated === 0 && retried.skipped === 0, 'أدت إعادة المحاولة إلى نقل بيانات مكرر.');
assert(storage.safeStorage.getItem('noor_settings') === first, 'تكررت أو تضاعفت بيانات JSON عند إعادة المحاولة.');

const otherUid = 'uid-other-account';
localStorage.setItem('noor_settings', JSON.stringify({ profile: 'must-not-leak' }));
localStorage.setItem('noor_legacy_migration_journal', JSON.stringify({ version: 1, uid, entries: [['noor_settings', first]] }));
storage.setActiveUser(otherUid);
let rejected = false;
try { storage.claimLegacyUserData(); } catch { rejected = true; }
assert(rejected, 'لم يُرفض استكمال سجل ترحيل مرتبط بحساب آخر.');

console.log(JSON.stringify({ passed: failures.length === 0, failures, checks: { resumed, retried, rejected } }, null, 2));
if (failures.length) process.exit(1);
