import { fullOfflineSurahs } from '../data/quran_text_full';
import { quranMetadata } from '../data/quran_metadata';

export interface QuranSearchResult {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
}

/** Normalize only the query; the bundled Quran text is returned unchanged. */
export function normalizeArabicSearch(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ـ/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function searchBundledQuran(query: string, limit = 80): QuranSearchResult[] {
  const normalizedQuery = normalizeArabicSearch(query);
  if (!normalizedQuery) return [];
  const results: QuranSearchResult[] = [];
  for (const surah of quranMetadata) {
    const local = fullOfflineSurahs[surah.number];
    for (const ayah of local?.ayahs || []) {
      if (normalizeArabicSearch(ayah.text).includes(normalizedQuery)) {
        results.push({ surahNumber: surah.number, surahName: surah.name, ayahNumber: ayah.number, text: ayah.text });
        if (results.length >= limit) return results;
      }
    }
  }
  return results;
}
