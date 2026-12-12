import { fullOfflineSurahs } from '../src/data/quran_text_full';

const keys = Object.keys(fullOfflineSurahs).map(Number).sort((a, b) => a - b);
const invalid = keys.filter((number) => {
  const surah = fullOfflineSurahs[number];
  return surah.number !== number || surah.numberOfAyahs !== surah.ayahs.length;
});
const totalAyahs = keys.reduce((sum, number) => sum + fullOfflineSurahs[number].ayahs.length, 0);

const result = {
  surahs: keys.length,
  firstSurah: keys[0],
  lastSurah: keys.at(-1),
  totalAyahs,
  invalidSurahs: invalid,
};

console.log(JSON.stringify(result, null, 2));

if (keys.length !== 114 || keys[0] !== 1 || keys.at(-1) !== 114 || invalid.length > 0) {
  console.error('Quran validation failed: expected 114 ordered surahs with matching ayah counts.');
  process.exit(1);
}
