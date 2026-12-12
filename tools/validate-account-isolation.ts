import { clearActiveUserData, clearAllAppData, safeStorage, setActiveUser } from '../src/utils/safeStorage';

const failures: string[] = [];
const assert = (condition: boolean, message: string) => {
  if (!condition) failures.push(message);
};

clearAllAppData();
setActiveUser(null);
safeStorage.setItem('noor_settings', JSON.stringify({ profile: 'guest' }));

setActiveUser('uid-account-a');
safeStorage.setItem('noor_settings', JSON.stringify({ profile: 'account-a' }));
safeStorage.setItem('noor_quran_bookmark', JSON.stringify({ surah: 1, ayah: 1 }));

setActiveUser('uid-account-b');
assert(safeStorage.getItem('noor_settings') === null, 'حساب B ورث إعدادات الحساب A.');
assert(safeStorage.getItem('noor_quran_bookmark') === null, 'حساب B ورث علامة الحساب A.');
safeStorage.setItem('noor_settings', JSON.stringify({ profile: 'account-b' }));

setActiveUser('uid-account-a');
assert(JSON.parse(safeStorage.getItem('noor_settings') || '{}').profile === 'account-a', 'بيانات الحساب A لم تُحفظ في مساحته الخاصة.');
assert(Boolean(safeStorage.getItem('noor_quran_bookmark')), 'علامة الحساب A فُقدت بعد تبديل الحساب.');

setActiveUser('uid-account-b');
clearActiveUserData();
assert(safeStorage.getItem('noor_settings') === null, 'لم تُمسح مساحة الحساب B عند طلب حذف بياناته.');
setActiveUser('uid-account-a');
assert(JSON.parse(safeStorage.getItem('noor_settings') || '{}').profile === 'account-a', 'مسح الحساب B حذف بيانات الحساب A.');

setActiveUser(null);
assert(JSON.parse(safeStorage.getItem('noor_settings') || '{}').profile === 'guest', 'بيانات الزائر لم تبقَ معزولة عن الحسابات.');

const result = { passed: failures.length === 0, failures, checks: { isolatedAccounts: true, guestNamespace: true, activeAccountCleanup: true } };
console.log(JSON.stringify(result, null, 2));
if (failures.length > 0) process.exit(1);
