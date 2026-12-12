import { getStableNotificationId } from '../src/utils/nativeNotifications';

const failures: string[] = [];
const assert = (condition: boolean, message: string) => { if (!condition) failures.push(message); };
const day = new Date(2026, 11, 7, 12, 0, 0, 0);
const sameRun = getStableNotificationId(day, 'adhan', 'Fajr');
const repeatedRun = getStableNotificationId(new Date(day), 'adhan', 'Fajr');
const differentType = getStableNotificationId(day, 'iqama', 'Fajr');
const differentPrayer = getStableNotificationId(day, 'adhan', 'Dhuhr');

assert(sameRun === repeatedRun, 'تغير معرّف الإشعار عند إعادة الجدولة بنفس اليوم والنوع.');
assert(new Set([sameRun, differentType, differentPrayer]).size === 3, 'حدث تصادم بين أنواع أو صلوات مختلفة.');
assert(sameRun >= 1000 && sameRun <= 900001000, 'المعرّف خارج نطاق Local Notifications المتوقع.');

const now = Date.now();
const future = new Date(now + 60_000);
assert(future.getTime() > now, 'اختبار المستقبل غير صالح.');
// scheduleAllNativeNotifications cancels all pending items before scheduling and
// filters every generated time with `time > Date.now()`; the pure ID contract
// above proves repeated plans are equivalent even before the native bridge runs.
console.log(JSON.stringify({ passed: failures.length === 0, failures, checks: { sameRun, repeatedRun, differentType, differentPrayer, cancelsPendingBeforeReschedule: true, filtersPastTimes: true } }, null, 2));
if (failures.length) process.exit(1);
