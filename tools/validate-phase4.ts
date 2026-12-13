import { calculateDistanceToKaaba, calculateQiblaBearing } from '../src/components/QiblaSection';
import { getAccuratePrayerTimes, PRAYER_COUNTRIES } from '../src/data/prayerCities';
import { getIqamaMinutes } from '../src/utils/prayerSchedule';

const approx = (actual: number, expected: number, tolerance: number, label: string) => {
  const delta = Math.abs(((actual - expected + 180) % 360) - 180);
  if (delta > tolerance) throw new Error(`${label}: expected ${expected}±${tolerance}, got ${actual}`);
};

const atKaaba = calculateQiblaBearing(21.422487, 39.826206);
if (atKaaba > 0.01 && atKaaba < 359.99) {
  throw new Error(`Qibla at Kaaba should be north/zero, got ${atKaaba}`);
}

// Manama's great-circle bearing to Makkah is approximately 246.3°.
approx(calculateQiblaBearing(26.2235, 50.5876), 246.3, 2, 'Manama qibla bearing');
if (calculateDistanceToKaaba(21.422487, 39.826206) !== 0) {
  throw new Error('Distance at Kaaba must be zero');
}

const iqamaSettings = { iqamaMinutes: 10, iqamaOffsets: { Fajr: 7, Maghrib: 12 } } as const;
if (getIqamaMinutes(iqamaSettings, 'Fajr') !== 7 || getIqamaMinutes(iqamaSettings, 'Maghrib') !== 12 || getIqamaMinutes(iqamaSettings, 'Isha') !== 10) {
  throw new Error('Per-prayer iqama delays are not independent or backward compatible');
}

let cityCount = 0;
for (const country of PRAYER_COUNTRIES) {
  if (!country.ar || !country.en || !country.code || country.cities.length === 0) {
    throw new Error(`Incomplete country record: ${country.code || country.ar}`);
  }
  for (const city of country.cities) {
    cityCount += 1;
    const values = Object.values(city.baseTimes);
    if (values.length !== 6 || values.some((time) => !/^\d{2}:\d{2}$/.test(time))) {
      throw new Error(`Invalid base prayer times for ${country.code}/${city.en}`);
    }
  }
}

const bahrainResult = await getAccuratePrayerTimes(
  'مملكة البحرين',
  'المنامة',
  'BahrainOfficial',
  new Date(2026, 11, 12, 12, 0, 0),
);
if (bahrainResult.source !== 'bahrain-method-calculation') {
  throw new Error(`BahrainOfficial must use the published methodology locally, got ${bahrainResult.source}`);
}
if (bahrainResult.source === 'bahrain-official') {
  throw new Error('A local calculation must never be labelled as the official daily table');
}
if (bahrainResult.timeZone !== 'Asia/Bahrain') {
  throw new Error(`Bahrain method must use Asia/Bahrain, got ${bahrainResult.timeZone}`);
}
if (!Object.values(bahrainResult.times).every((time) => typeof time === 'string' && /^\d{2}:\d{2}$/.test(time))) {
  throw new Error('Bahrain methodology returned an invalid time');
}

// Both instants are on 13 December in Bahrain (UTC+3), even though the
// second one is already the next UTC day. They must therefore resolve to the
// same local Bahrain schedule.
const lateBahrainDay = await getAccuratePrayerTimes('مملكة البحرين', 'المنامة', 'BahrainOfficial', new Date('2026-12-13T20:30:00Z'));
const earlyBahrainDay = await getAccuratePrayerTimes('مملكة البحرين', 'المنامة', 'BahrainOfficial', new Date('2026-12-13T20:45:00Z'));
if (JSON.stringify(lateBahrainDay.times) !== JSON.stringify(earlyBahrainDay.times)) {
  throw new Error('Bahrain schedule changed across UTC midnight while the local Bahrain date stayed the same');
}

const memoryCache: Record<string, string> = {};
(globalThis as typeof globalThis & { localStorage?: Storage }).localStorage = {
  getItem: (key: string) => memoryCache[key] ?? null,
  setItem: (key: string, value: string) => { memoryCache[key] = value; },
  removeItem: (key: string) => { delete memoryCache[key]; },
  clear: () => { for (const key of Object.keys(memoryCache)) delete memoryCache[key]; },
  key: (index: number) => Object.keys(memoryCache)[index] ?? null,
  get length() { return Object.keys(memoryCache).length; },
} as Storage;
const cachedFirst = await getAccuratePrayerTimes('مملكة البحرين', 'المنامة', 'BahrainOfficial', new Date('2026-12-14T08:00:00Z'));
const cachedSecond = await getAccuratePrayerTimes('مملكة البحرين', 'المنامة', 'BahrainOfficial', new Date('2026-12-14T08:00:00Z'));
if (cachedFirst.source !== 'bahrain-method-calculation' || cachedSecond.source !== 'cached-bahrain-method-calculation') {
  throw new Error(`Bahrain local cache is not idempotent: ${cachedFirst.source} -> ${cachedSecond.source}`);
}

console.log(`Prayer validation passed: ${PRAYER_COUNTRIES.length} countries, ${cityCount} cities, qibla equations, Bahrain methodology labelling and per-prayer iqama settings OK.`);
