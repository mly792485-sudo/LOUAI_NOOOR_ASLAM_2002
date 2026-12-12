import { azkarData } from '../src/data/azkar';
import { hadithsData } from '../src/data/hadith';
import { fullOfflineSurahs } from '../src/data/quran_text_full';
import { calculateDistanceToKaaba, calculateQiblaBearing } from '../src/components/QiblaSection';
import { calculateZakat } from '../src/utils/zakat';

const failures: string[] = [];
const assert = (condition: boolean, message: string) => { if (!condition) failures.push(message); };

const quranKeys = Object.keys(fullOfflineSurahs).map(Number).sort((a, b) => a - b);
assert(quranKeys.length === 114, 'القرآن المحلي لا يحتوي 114 سورة.');
assert(quranKeys.reduce((sum, key) => sum + fullOfflineSurahs[key].ayahs.length, 0) === 6236, 'عدد آيات القرآن المحلي غير مطابق.');

assert(azkarData.length > 0, 'بيانات الأذكار فارغة.');
for (const category of azkarData) {
  assert(Boolean(category.id && category.name && category.items.length > 0), `قسم أذكار غير صالح: ${category.id}`);
  for (const item of category.items) {
    assert(Boolean(item.text.trim()) && Number.isInteger(item.count) && item.count > 0, `ذكر غير صالح: ${category.id}/${item.id}`);
  }
}

assert(hadithsData.length > 0, 'بيانات الأحاديث فارغة.');
for (const hadith of hadithsData) {
  assert(Boolean(hadith.text.trim() && hadith.narrator.trim() && hadith.chapter?.trim()), `حديث ناقص البيانات: ${hadith.id}`);
  assert(hadith.source === 'البخاري' || hadith.source === 'مسلم', `مصدر حديث غير مسموح: ${hadith.id}`);
}

const bahrainQibla = calculateQiblaBearing(26.2235, 50.5876);
assert(bahrainQibla > 230 && bahrainQibla < 260, `زاوية القبلة للمنامة غير منطقية: ${bahrainQibla}`);
assert(calculateDistanceToKaaba(21.422487, 39.826206) === 0, 'مسافة الكعبة من إحداثياتها ليست صفرًا.');

const zakat = calculateZakat({ cash: 10000, goldWeight: 0, goldPricePerGram: 0, debts: 0, nisabPricePerGram: 100, nisabMode: 'gold' });
assert(zakat.eligible && zakat.nisab === 8500 && zakat.zakat === 250, 'حساب الزكاة الأساسي غير صحيح.');
const belowNisab = calculateZakat({ cash: 5000, goldWeight: 0, goldPricePerGram: 0, debts: 0, nisabPricePerGram: 100, nisabMode: 'gold' });
assert(!belowNisab.eligible && belowNisab.zakat === 0, 'حاسبة الزكاة احتسبت زكاة دون النصاب.');

const result = { passed: failures.length === 0, failures, checks: { surahs: quranKeys.length, adhkarCategories: azkarData.length, hadiths: hadithsData.length, bahrainQibla, zakat: zakat.zakat } };
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exit(1);
