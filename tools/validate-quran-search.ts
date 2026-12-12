import { fullOfflineSurahs } from '../src/data/quran_text_full';
import { normalizeArabicSearch, searchBundledQuran } from '../src/utils/quranSearch';

const failures: string[] = [];
const assert = (condition: boolean, message: string) => { if (!condition) failures.push(message); };

const totalAyahs = Object.values(fullOfflineSurahs).reduce((sum, surah) => sum + surah.ayahs.length, 0);
const results = searchBundledQuran('الحمد لله');
const unvocalized = searchBundledQuran('الرحمن الرحيم');
const exact = results.find((item) => item.surahNumber === 1 && item.ayahNumber === 2);

assert(totalAyahs === 6236, `عدد الآيات المحلي غير متوقع: ${totalAyahs}`);
assert(results.length > 0, 'لم يجد البحث المحلي عبارة موجودة في النص القرآني.');
assert(Boolean(exact), 'لم يحدد البحث سورة الفاتحة الآية الثانية.');
assert(unvocalized.length > 0, 'لم يتعامل البحث مع اختلاف التشكيل.');
assert(normalizeArabicSearch('ٱلرَّحْمَٰنِ') === normalizeArabicSearch('الرحمن'), 'فشل تطبيع البحث العربي دون تغيير النص الأصلي.');
assert(searchBundledQuran('عبارة غير موجودة إطلاقاً').length === 0, 'أعاد البحث نتيجة لعبارة غير موجودة.');

console.log(JSON.stringify({ passed: failures.length === 0, failures, checks: { totalAyahs, matches: results.length, unvocalizedMatches: unvocalized.length, exact: exact ? `${exact.surahNumber}:${exact.ayahNumber}` : null } }, null, 2));
if (failures.length) process.exit(1);
