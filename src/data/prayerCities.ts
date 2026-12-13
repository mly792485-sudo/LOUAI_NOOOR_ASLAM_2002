/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan';

export interface CityInfo {
  ar: string;
  en: string;
  baseTimes: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
}

export interface CountryInfo {
  ar: string;
  en: string;
  code: string;
  cities: CityInfo[];
}

export const PRAYER_COUNTRIES: CountryInfo[] = [
  {
    ar: 'مملكة البحرين',
    en: 'Bahrain',
    code: 'BH',
    cities: [
      { ar: 'المنامة', en: 'Manama', baseTimes: { Fajr: '03:48', Sunrise: '05:10', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
      { ar: 'المحرق', en: 'Muharraq', baseTimes: { Fajr: '03:48', Sunrise: '05:10', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
      { ar: 'الرفاع', en: 'Riffa', baseTimes: { Fajr: '03:49', Sunrise: '05:11', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
      { ar: 'مدينة حمد', en: 'Hamad Town', baseTimes: { Fajr: '03:49', Sunrise: '05:11', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
      { ar: 'مدينة عيسى', en: 'Isa Town', baseTimes: { Fajr: '03:48', Sunrise: '05:10', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
      { ar: 'سترة', en: 'Sitra', baseTimes: { Fajr: '03:48', Sunrise: '05:10', Dhuhr: '11:46', Asr: '15:12', Maghrib: '18:23', Isha: '19:53' } },
    ]
  },
  {
    ar: 'المملكة العربية السعودية',
    en: 'Saudi Arabia',
    code: 'SA',
    cities: [
      { ar: 'الرياض', en: 'Riyadh', baseTimes: { Fajr: '04:05', Sunrise: '05:26', Dhuhr: '11:58', Asr: '15:21', Maghrib: '18:30', Isha: '20:00' } },
      { ar: 'مكة المكرمة', en: 'Makkah', baseTimes: { Fajr: '04:30', Sunrise: '05:50', Dhuhr: '12:20', Asr: '15:38', Maghrib: '18:50', Isha: '20:20' } },
      { ar: 'المدينة المنورة', en: 'Madinah', baseTimes: { Fajr: '04:26', Sunrise: '05:48', Dhuhr: '12:20', Asr: '15:42', Maghrib: '18:52', Isha: '20:22' } },
      { ar: 'جدة', en: 'Jeddah', baseTimes: { Fajr: '04:32', Sunrise: '05:52', Dhuhr: '12:22', Asr: '15:40', Maghrib: '18:52', Isha: '20:22' } },
      { ar: 'الدمام', en: 'Dammam', baseTimes: { Fajr: '03:52', Sunrise: '05:14', Dhuhr: '11:48', Asr: '15:13', Maghrib: '18:22', Isha: '19:52' } },
      { ar: 'الخبر', en: 'Khobar', baseTimes: { Fajr: '03:51', Sunrise: '05:13', Dhuhr: '11:47', Asr: '15:12', Maghrib: '18:21', Isha: '19:51' } },
      { ar: 'أبها', en: 'Abha', baseTimes: { Fajr: '04:30', Sunrise: '05:46', Dhuhr: '12:15', Asr: '15:31', Maghrib: '18:44', Isha: '20:14' } },
      { ar: 'تبوك', en: 'Tabuk', baseTimes: { Fajr: '04:28', Sunrise: '05:53', Dhuhr: '12:32', Asr: '16:02', Maghrib: '19:10', Isha: '20:40' } },
      { ar: 'بريدة / القصيم', en: 'Buraidah', baseTimes: { Fajr: '04:12', Sunrise: '05:34', Dhuhr: '12:08', Asr: '15:33', Maghrib: '18:41', Isha: '20:11' } },
      { ar: 'حائل', en: 'Hail', baseTimes: { Fajr: '04:15', Sunrise: '05:39', Dhuhr: '12:13', Asr: '15:41', Maghrib: '18:48', Isha: '20:18' } },
      { ar: 'جازان', en: 'Jazan', baseTimes: { Fajr: '04:32', Sunrise: '05:47', Dhuhr: '12:15', Asr: '15:29', Maghrib: '18:43', Isha: '20:13' } },
      { ar: 'نجران', en: 'Najran', baseTimes: { Fajr: '04:24', Sunrise: '05:40', Dhuhr: '12:08', Asr: '15:23', Maghrib: '18:36', Isha: '20:06' } },
      { ar: 'الطائف', en: 'Taif', baseTimes: { Fajr: '04:28', Sunrise: '05:48', Dhuhr: '12:18', Asr: '15:36', Maghrib: '18:48', Isha: '20:18' } }
    ]
  },
  {
    ar: 'الإمارات العربية المتحدة',
    en: 'United Arab Emirates',
    code: 'AE',
    cities: [
      { ar: 'أبوظبي', en: 'Abu Dhabi', baseTimes: { Fajr: '04:12', Sunrise: '05:32', Dhuhr: '12:22', Asr: '15:44', Maghrib: '19:12', Isha: '20:42' } },
      { ar: 'دبي', en: 'Dubai', baseTimes: { Fajr: '04:08', Sunrise: '05:28', Dhuhr: '12:18', Asr: '15:40', Maghrib: '19:08', Isha: '20:38' } },
      { ar: 'الشارقة', en: 'Sharjah', baseTimes: { Fajr: '04:07', Sunrise: '05:27', Dhuhr: '12:17', Asr: '15:39', Maghrib: '19:07', Isha: '20:37' } },
      { ar: 'عجمان', en: 'Ajman', baseTimes: { Fajr: '04:07', Sunrise: '05:27', Dhuhr: '12:17', Asr: '15:39', Maghrib: '19:07', Isha: '20:37' } },
      { ar: 'رأس الخيمة', en: 'Ras Al Khaimah', baseTimes: { Fajr: '04:05', Sunrise: '05:25', Dhuhr: '12:15', Asr: '15:38', Maghrib: '19:05', Isha: '20:35' } },
      { ar: 'الفجيرة', en: 'Fujairah', baseTimes: { Fajr: '04:05', Sunrise: '05:24', Dhuhr: '12:14', Asr: '15:36', Maghrib: '19:04', Isha: '20:34' } },
      { ar: 'العين', en: 'Al Ain', baseTimes: { Fajr: '04:09', Sunrise: '05:29', Dhuhr: '12:18', Asr: '15:40', Maghrib: '19:07', Isha: '20:37' } }
    ]
  },
  {
    ar: 'دولة الكويت',
    en: 'Kuwait',
    code: 'KW',
    cities: [
      { ar: 'مدينة الكويت', en: 'Kuwait City', baseTimes: { Fajr: '03:42', Sunrise: '05:07', Dhuhr: '11:48', Asr: '15:22', Maghrib: '18:29', Isha: '20:01' } },
      { ar: 'الأحمدي', en: 'Ahmadi', baseTimes: { Fajr: '03:43', Sunrise: '05:08', Dhuhr: '11:48', Asr: '15:22', Maghrib: '18:29', Isha: '20:01' } },
      { ar: 'حولي', en: 'Hawalli', baseTimes: { Fajr: '03:42', Sunrise: '05:07', Dhuhr: '11:48', Asr: '15:22', Maghrib: '18:29', Isha: '20:01' } },
      { ar: 'الجهراء', en: 'Jahra', baseTimes: { Fajr: '03:43', Sunrise: '05:08', Dhuhr: '11:49', Asr: '15:23', Maghrib: '18:30', Isha: '20:02' } }
    ]
  },
  {
    ar: 'دولة قطر',
    en: 'Qatar',
    code: 'QA',
    cities: [
      { ar: 'الدوحة', en: 'Doha', baseTimes: { Fajr: '03:46', Sunrise: '05:08', Dhuhr: '11:43', Asr: '15:08', Maghrib: '18:18', Isha: '19:48' } },
      { ar: 'الريان', en: 'Al Rayyan', baseTimes: { Fajr: '03:46', Sunrise: '05:08', Dhuhr: '11:43', Asr: '15:08', Maghrib: '18:18', Isha: '19:48' } },
      { ar: 'الوكرة', en: 'Al Wakrah', baseTimes: { Fajr: '03:46', Sunrise: '05:08', Dhuhr: '11:43', Asr: '15:08', Maghrib: '18:18', Isha: '19:48' } }
    ]
  },
  {
    ar: 'سلطنة عمان',
    en: 'Oman',
    code: 'OM',
    cities: [
      { ar: 'مسقط', en: 'Muscat', baseTimes: { Fajr: '04:02', Sunrise: '05:22', Dhuhr: '12:08', Asr: '15:28', Maghrib: '18:54', Isha: '20:24' } },
      { ar: 'صلالة', en: 'Salalah', baseTimes: { Fajr: '04:35', Sunrise: '05:51', Dhuhr: '12:28', Asr: '15:43', Maghrib: '19:05', Isha: '20:35' } },
      { ar: 'صحار', en: 'Sohar', baseTimes: { Fajr: '04:05', Sunrise: '05:25', Dhuhr: '12:12', Asr: '15:32', Maghrib: '18:58', Isha: '20:28' } }
    ]
  },
  {
    ar: 'جمهورية مصر العربية',
    en: 'Egypt',
    code: 'EG',
    cities: [
      { ar: 'القاهرة', en: 'Cairo', baseTimes: { Fajr: '03:48', Sunrise: '05:20', Dhuhr: '11:58', Asr: '15:34', Maghrib: '18:36', Isha: '20:06' } },
      { ar: 'الإسكندرية', en: 'Alexandria', baseTimes: { Fajr: '03:49', Sunrise: '05:24', Dhuhr: '12:03', Asr: '15:41', Maghrib: '18:42', Isha: '20:13' } },
      { ar: 'الجيزة', en: 'Giza', baseTimes: { Fajr: '03:49', Sunrise: '05:21', Dhuhr: '11:58', Asr: '15:34', Maghrib: '18:36', Isha: '20:06' } },
      { ar: 'طنطا', en: 'Tanta', baseTimes: { Fajr: '03:46', Sunrise: '05:20', Dhuhr: '11:59', Asr: '15:36', Maghrib: '18:38', Isha: '20:09' } },
      { ar: 'المنصورة', en: 'Mansoura', baseTimes: { Fajr: '03:44', Sunrise: '05:19', Dhuhr: '11:58', Asr: '15:35', Maghrib: '18:37', Isha: '20:08' } },
      { ar: 'أسوان', en: 'Aswan', baseTimes: { Fajr: '04:01', Sunrise: '05:25', Dhuhr: '11:52', Asr: '15:17', Maghrib: '18:19', Isha: '19:43' } },
      { ar: 'الأقصر', en: 'Luxor', baseTimes: { Fajr: '03:57', Sunrise: '05:23', Dhuhr: '11:52', Asr: '15:20', Maghrib: '18:21', Isha: '19:47' } }
    ]
  },
  {
    ar: 'المملكة الأردنية الهاشمية',
    en: 'Jordan',
    code: 'JO',
    cities: [
      { ar: 'عمان', en: 'Amman', baseTimes: { Fajr: '04:02', Sunrise: '05:35', Dhuhr: '12:35', Asr: '16:15', Maghrib: '19:35', Isha: '21:05' } },
      { ar: 'الزرقاء', en: 'Zarqa', baseTimes: { Fajr: '04:01', Sunrise: '05:34', Dhuhr: '12:35', Asr: '16:15', Maghrib: '19:35', Isha: '21:05' } },
      { ar: 'إربد', en: 'Irbid', baseTimes: { Fajr: '04:00', Sunrise: '05:35', Dhuhr: '12:36', Asr: '16:16', Maghrib: '19:37', Isha: '21:07' } },
      { ar: 'العقبة', en: 'Aqaba', baseTimes: { Fajr: '04:12', Sunrise: '05:42', Dhuhr: '12:39', Asr: '16:14', Maghrib: '19:36', Isha: '21:02' } }
    ]
  },
  {
    ar: 'جمهورية العراق',
    en: 'Iraq',
    code: 'IQ',
    cities: [
      { ar: 'بغداد', en: 'Baghdad', baseTimes: { Fajr: '03:38', Sunrise: '05:12', Dhuhr: '12:12', Asr: '15:52', Maghrib: '19:12', Isha: '20:42' } },
      { ar: 'الموصل', en: 'Mosul', baseTimes: { Fajr: '03:32', Sunrise: '05:12', Dhuhr: '12:17', Asr: '16:01', Maghrib: '19:22', Isha: '20:55' } },
      { ar: 'البصرة', en: 'Basra', baseTimes: { Fajr: '03:42', Sunrise: '05:10', Dhuhr: '11:53', Asr: '15:28', Maghrib: '18:36', Isha: '20:06' } },
      { ar: 'أربيل', en: 'Erbil', baseTimes: { Fajr: '03:30', Sunrise: '05:10', Dhuhr: '12:14', Asr: '15:59', Maghrib: '19:19', Isha: '20:52' } },
      { ar: 'النجف الأشرف', en: 'Najaf', baseTimes: { Fajr: '03:43', Sunrise: '05:16', Dhuhr: '12:14', Asr: '15:52', Maghrib: '19:12', Isha: '20:41' } }
    ]
  },
  {
    ar: 'دولة فلسطين',
    en: 'Palestine',
    code: 'PS',
    cities: [
      { ar: 'القدس الشريف', en: 'Jerusalem', baseTimes: { Fajr: '04:05', Sunrise: '05:38', Dhuhr: '12:38', Asr: '16:18', Maghrib: '19:38', Isha: '21:08' } },
      { ar: 'غزة', en: 'Gaza', baseTimes: { Fajr: '04:10', Sunrise: '05:42', Dhuhr: '12:41', Asr: '16:20', Maghrib: '19:40', Isha: '21:10' } },
      { ar: 'رام الله', en: 'Ramallah', baseTimes: { Fajr: '04:05', Sunrise: '05:38', Dhuhr: '12:38', Asr: '16:18', Maghrib: '19:38', Isha: '21:08' } },
      { ar: 'نابلس', en: 'Nablus', baseTimes: { Fajr: '04:03', Sunrise: '05:37', Dhuhr: '12:38', Asr: '16:18', Maghrib: '19:39', Isha: '21:09' } }
    ]
  },
  {
    ar: 'الجمهورية اللبنانية',
    en: 'Lebanon',
    code: 'LB',
    cities: [
      { ar: 'بيروت', en: 'Beirut', baseTimes: { Fajr: '03:58', Sunrise: '05:35', Dhuhr: '12:38', Asr: '16:20', Maghrib: '19:41', Isha: '21:12' } },
      { ar: 'طرابلس', en: 'Tripoli', baseTimes: { Fajr: '03:56', Sunrise: '05:34', Dhuhr: '12:38', Asr: '16:21', Maghrib: '19:42', Isha: '21:14' } },
      { ar: 'صيدا', en: 'Sidon', baseTimes: { Fajr: '03:59', Sunrise: '05:36', Dhuhr: '12:38', Asr: '16:20', Maghrib: '19:40', Isha: '21:11' } }
    ]
  },
  {
    ar: 'الجمهورية العربية السورية',
    en: 'Syria',
    code: 'SY',
    cities: [
      { ar: 'دمشق', en: 'Damascus', baseTimes: { Fajr: '03:55', Sunrise: '05:32', Dhuhr: '12:35', Asr: '16:17', Maghrib: '19:38', Isha: '21:08' } },
      { ar: 'حلب', en: 'Aleppo', baseTimes: { Fajr: '03:47', Sunrise: '05:27', Dhuhr: '12:33', Asr: '16:18', Maghrib: '19:39', Isha: '21:12' } },
      { ar: 'حمص', en: 'Homs', baseTimes: { Fajr: '03:52', Sunrise: '05:30', Dhuhr: '12:34', Asr: '16:17', Maghrib: '19:38', Isha: '21:10' } }
    ]
  },
  {
    ar: 'المملكة المغربية',
    en: 'Morocco',
    code: 'MA',
    cities: [
      { ar: 'الرباط', en: 'Rabat', baseTimes: { Fajr: '03:52', Sunrise: '05:30', Dhuhr: '12:35', Asr: '16:18', Maghrib: '19:40', Isha: '21:10' } },
      { ar: 'الدار البيضاء', en: 'Casablanca', baseTimes: { Fajr: '03:55', Sunrise: '05:33', Dhuhr: '12:37', Asr: '16:20', Maghrib: '19:41', Isha: '21:11' } },
      { ar: 'مراكش', en: 'Marrakech', baseTimes: { Fajr: '04:02', Sunrise: '05:38', Dhuhr: '12:38', Asr: '16:18', Maghrib: '19:38', Isha: '21:06' } },
      { ar: 'طنجة', en: 'Tangier', baseTimes: { Fajr: '03:48', Sunrise: '05:28', Dhuhr: '12:35', Asr: '16:20', Maghrib: '19:42', Isha: '21:15' } },
      { ar: 'فاس', en: 'Fes', baseTimes: { Fajr: '03:48', Sunrise: '05:26', Dhuhr: '12:31', Asr: '16:13', Maghrib: '19:35', Isha: '21:05' } }
    ]
  },
  {
    ar: 'الجمهورية الجزائرية',
    en: 'Algeria',
    code: 'DZ',
    cities: [
      { ar: 'الجزائر العاصمة', en: 'Algiers', baseTimes: { Fajr: '03:46', Sunrise: '05:25', Dhuhr: '12:48', Asr: '16:32', Maghrib: '20:11', Isha: '21:43' } },
      { ar: 'وهران', en: 'Oran', baseTimes: { Fajr: '03:58', Sunrise: '05:36', Dhuhr: '12:58', Asr: '16:42', Maghrib: '20:20', Isha: '21:51' } },
      { ar: 'قسنطينة', en: 'Constantine', baseTimes: { Fajr: '03:36', Sunrise: '05:15', Dhuhr: '12:38', Asr: '16:22', Maghrib: '20:01', Isha: '21:33' } }
    ]
  },
  {
    ar: 'الجمهورية التونسية',
    en: 'Tunisia',
    code: 'TN',
    cities: [
      { ar: 'تونس العاصمة', en: 'Tunis', baseTimes: { Fajr: '03:26', Sunrise: '05:06', Dhuhr: '12:28', Asr: '16:12', Maghrib: '19:50', Isha: '21:23' } },
      { ar: 'صفاقس', en: 'Sfax', baseTimes: { Fajr: '03:32', Sunrise: '05:09', Dhuhr: '12:27', Asr: '16:09', Maghrib: '19:45', Isha: '21:16' } },
      { ar: 'سوسة', en: 'Sousse', baseTimes: { Fajr: '03:28', Sunrise: '05:07', Dhuhr: '12:27', Asr: '16:10', Maghrib: '19:47', Isha: '21:19' } }
    ]
  },
  {
    ar: 'الجمهورية اليمنية',
    en: 'Yemen',
    code: 'YE',
    cities: [
      { ar: 'صنعاء', en: 'Sanaa', baseTimes: { Fajr: '04:22', Sunrise: '05:38', Dhuhr: '12:12', Asr: '15:26', Maghrib: '18:38', Isha: '19:52' } },
      { ar: 'عدن', en: 'Aden', baseTimes: { Fajr: '04:25', Sunrise: '05:39', Dhuhr: '12:10', Asr: '15:22', Maghrib: '18:34', Isha: '19:47' } },
      { ar: 'تعز', en: 'Taiz', baseTimes: { Fajr: '04:26', Sunrise: '05:41', Dhuhr: '12:13', Asr: '15:26', Maghrib: '18:38', Isha: '19:51' } }
    ]
  },
  {
    ar: 'جمهورية السودان',
    en: 'Sudan',
    code: 'SD',
    cities: [
      { ar: 'الخرطوم', en: 'Khartoum', baseTimes: { Fajr: '04:12', Sunrise: '05:30', Dhuhr: '12:02', Asr: '15:22', Maghrib: '18:25', Isha: '19:43' } },
      { ar: 'أم درمان', en: 'Omdurman', baseTimes: { Fajr: '04:12', Sunrise: '05:30', Dhuhr: '12:02', Asr: '15:22', Maghrib: '18:25', Isha: '19:43' } },
      { ar: 'بورتسودان', en: 'Port Sudan', baseTimes: { Fajr: '03:53', Sunrise: '05:13', Dhuhr: '11:47', Asr: '15:08', Maghrib: '18:12', Isha: '19:31' } }
    ]
  },
  {
    ar: 'دولة ليبيا',
    en: 'Libya',
    code: 'LY',
    cities: [
      { ar: 'طرابلس', en: 'Tripoli', baseTimes: { Fajr: '04:12', Sunrise: '05:48', Dhuhr: '13:08', Asr: '16:51', Maghrib: '20:28', Isha: '21:56' } },
      { ar: 'بنغازي', en: 'Benghazi', baseTimes: { Fajr: '03:52', Sunrise: '05:28', Dhuhr: '12:48', Asr: '16:31', Maghrib: '20:08', Isha: '21:36' } }
    ]
  },
  {
    ar: 'الجمهورية التركية',
    en: 'Turkey',
    code: 'TR',
    cities: [
      { ar: 'اسطنبول', en: 'Istanbul', baseTimes: { Fajr: '03:42', Sunrise: '05:32', Dhuhr: '13:08', Asr: '17:01', Maghrib: '20:34', Isha: '22:15' } },
      { ar: 'أنقرة', en: 'Ankara', baseTimes: { Fajr: '03:32', Sunrise: '05:20', Dhuhr: '12:53', Asr: '16:47', Maghrib: '20:20', Isha: '22:00' } }
    ]
  }
];

// Calculation Method IDs for the AlAdhan API. BahrainOfficial is intentionally
// not sent to AlAdhan: the official Bahrain calendar has its own published
// profile and cannot be represented by an Umm Al-Qura method ID alone.
export const METHOD_IDS: { [key: string]: number } = {
  BahrainOfficial: 4,
  Karachi: 1,
  UmmAlQura: 4,
  MWL: 3,
  ISNA: 2,
  Egypt: 5,
  GulfRegion: 8,
  Diyanet: 13,
};

// The Bahrain profile is only for Bahrain. For a user travelling elsewhere,
// choose a sensible regional default unless the user explicitly selected a
// calculation method in Settings.
const COUNTRY_DEFAULT_METHODS: Record<string, number> = {
  BH: 4,
  SA: 4,
  AE: 8,
  QA: 8,
  KW: 8,
  OM: 8,
  EG: 5,
  TR: 13,
  ID: 11,
  MY: 11,
  PK: 1,
  BD: 1,
  IN: 1,
};

const BAHRAIN_EAST = { latitude: 26.27, longitude: 50.68 };
const BAHRAIN_WEST = { latitude: 26.22, longitude: 50.44 };
const BAHRAIN_TIMEZONE_OFFSET_HOURS = 3;
// Current government evidence for the adopted calendar. The former Sunni
// Waqf daily page currently returns 404, so this URL is documentation of the
// official reference, not a claim that the app has downloaded its daily table.
export const BAHRAIN_OFFICIAL_SOURCE_URL = 'https://www.iga.gov.bh/en/article/in-line-with-the-government-apps-merger-plan-islamiyat-app-services-migrated-to-the-mygov-app';

// Built-in coordinates keep the selected Bahrain city usable in airplane mode.
// GPS coordinates, when available, still take precedence over this table.
const BUILT_IN_CITY_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  'BH:Manama': { latitude: 26.2235, longitude: 50.5876 },
  'BH:Muharraq': { latitude: 26.2572, longitude: 50.6119 },
  'BH:Riffa': { latitude: 26.1300, longitude: 50.5550 },
  'BH:Hamad Town': { latitude: 26.1150, longitude: 50.5069 },
  'BH:Isa Town': { latitude: 26.1736, longitude: 50.5478 },
  'BH:Sitra': { latitude: 26.1547, longitude: 50.6206 },
};

const getBuiltInCityCoordinates = (countryCode: string, cityName: string) =>
  BUILT_IN_CITY_COORDINATES[`${countryCode}:${cityName}`];

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;
const radiansToDegrees = (radians: number) => (radians * 180) / Math.PI;

const normaliseMinutes = (minutes: number) => {
  const rounded = Math.round(minutes);
  return ((rounded % 1440) + 1440) % 1440;
};

const formatMinutes = (minutes: number) => {
  const normalised = normaliseMinutes(minutes);
  const hours = Math.floor(normalised / 60);
  const mins = normalised % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

const applyLocalOffsets = (times: Record<string, string>, offsets: Partial<Record<string, number>>) => Object.fromEntries(
  Object.entries(times).map(([name, value]) => {
    const [hour, minute] = value.split(':').map(Number);
    return [name, formatMinutes(hour * 60 + minute + Number(offsets[name] || 0))];
  }),
) as typeof times;

/**
 * Solar calculation used for the Bahrain official calendar profile.
 * The published profile uses the Zubarah/Bahrain calendar approach:
 * eastern Bahrain for Fajr/Sunrise, western Bahrain for the remaining
 * solar events, one minute adjustments for the published meridian rules,
 * and Isha as Maghrib + 90 minutes.
 */
function calculateBahrainOfficialTimes(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const dayOfYear = Math.floor(
    (Date.UTC(year, month, day) - Date.UTC(year, 0, 0)) / 86400000,
  );
  const gamma = (2 * Math.PI / 365) * (dayOfYear - 1);
  const equationOfTime = 229.18 * (
    0.000075 +
    0.001868 * Math.cos(gamma) -
    0.032077 * Math.sin(gamma) -
    0.014615 * Math.cos(2 * gamma) -
    0.040849 * Math.sin(2 * gamma)
  );
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const solarNoon = (longitude: number) =>
    720 - 4 * longitude - equationOfTime + BAHRAIN_TIMEZONE_OFFSET_HOURS * 60;

  const hourAngle = (latitude: number, altitudeDegrees: number) => {
    const latitudeRad = degreesToRadians(latitude);
    const altitudeRad = degreesToRadians(altitudeDegrees);
    const cosine = (
      Math.sin(altitudeRad) - Math.sin(latitudeRad) * Math.sin(declination)
    ) / (Math.cos(latitudeRad) * Math.cos(declination));
    // Clamp for the rare polar/edge case so a bad floating-point value does
    // not make the whole app fail to render.
    return radiansToDegrees(Math.acos(Math.max(-1, Math.min(1, cosine))));
  };

  const eventPair = (location: { latitude: number; longitude: number }, altitude: number) => {
    const noon = solarNoon(location.longitude);
    const angle = hourAngle(location.latitude, altitude);
    return { sunrise: noon - angle * 4, sunset: noon + angle * 4 };
  };

  const eastSun = eventPair(BAHRAIN_EAST, -0.833);
  const westSun = eventPair(BAHRAIN_WEST, -0.833);
  const eastFajr = solarNoon(BAHRAIN_EAST.longitude) - hourAngle(BAHRAIN_EAST.latitude, -18) * 4;
  const westNoon = solarNoon(BAHRAIN_WEST.longitude);
  const asrAltitude = radiansToDegrees(
    Math.atan(1 / (1 + Math.tan(Math.abs(degreesToRadians(BAHRAIN_WEST.latitude) - declination)))),
  );
  const westAsr = solarNoon(BAHRAIN_WEST.longitude) + hourAngle(BAHRAIN_WEST.latitude, asrAltitude) * 4;
  const maghrib = westSun.sunset + 1;

  return {
    Fajr: formatMinutes(eastFajr),
    Sunrise: formatMinutes(eastSun.sunrise),
    Dhuhr: formatMinutes(westNoon + 1),
    Asr: formatMinutes(westAsr),
    Maghrib: formatMinutes(maghrib),
    Isha: formatMinutes(maghrib + 90),
  };
}

// Helper to find Country & City
export function findCountryAndCity(countryName?: string, cityName?: string) {
  const normalizedCountry = countryName?.trim().toLocaleLowerCase();
  let countryObj = PRAYER_COUNTRIES.find(c => {
    const ar = c.ar.toLocaleLowerCase();
    const en = c.en.toLocaleLowerCase();
    return Boolean(normalizedCountry && (ar === normalizedCountry || en === normalizedCountry || ar.includes(normalizedCountry) || normalizedCountry.includes(ar) || en.includes(normalizedCountry) || normalizedCountry.includes(en)));
  });

  if (!countryObj) {
    // Search city in all countries if country not explicitly set
    countryObj = PRAYER_COUNTRIES.find(c => c.cities.some(city => city.ar === cityName || city.en === cityName)) || PRAYER_COUNTRIES[0]; // Default Bahrain
  }

  const cityObj = countryObj.cities.find(c => c.ar === cityName || c.en === cityName) || countryObj.cities[0];

  return { country: countryObj, city: cityObj };
}

const formatApiDate = (date: Date) => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${day}-${month}-${date.getFullYear()}`;
};

const getHijriDate = (date: Date) => {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return undefined;
  }
};

const getTimeZoneForCountry = (countryCode: string) => ({
  BH: 'Asia/Bahrain',
  SA: 'Asia/Riyadh',
  AE: 'Asia/Dubai',
  QA: 'Asia/Qatar',
  KW: 'Asia/Kuwait',
  OM: 'Asia/Muscat',
  EG: 'Africa/Cairo',
  TR: 'Europe/Istanbul',
} as Record<string, string>)[countryCode] || Intl.DateTimeFormat().resolvedOptions().timeZone || 'local';

const getDatePartsInTimeZone = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
  return { year: values.year, month: values.month, day: values.day };
};

const dateInTimeZone = (date: Date, timeZone: string) => {
  const parts = getDatePartsInTimeZone(date, timeZone);
  return new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0, 0);
};

const prayerCacheKey = (country: string, city: string, date: Date, timeZone: string, method: string, methodId: number, coordinates?: { latitude: number; longitude: number }, highLatitudeRule = 'none') => {
  return `noor-prayer-times-v7:${country}:${city}:${formatApiDate(date)}:${timeZone}:${method}:${methodId}:${highLatitudeRule}:${coordinates ? `${coordinates.latitude.toFixed(4)},${coordinates.longitude.toFixed(4)}` : 'city'}`;
};

const readCachedPrayerTimes = (key: string) => {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCachedPrayerTimes = (key: string, value: unknown) => {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing or native WebViews.
  }
};

const localCalculationParameters = (method: string, countryCode: string) => {
  let parameters = method === 'UmmAlQura'
    ? CalculationMethod.UmmAlQura()
    : method === 'Egypt'
      ? CalculationMethod.Egyptian()
      : method === 'Karachi'
        ? CalculationMethod.Karachi()
        : method === 'ISNA'
          ? CalculationMethod.NorthAmerica()
          : method === 'Diyanet'
            ? CalculationMethod.Turkey()
            : method === 'GulfRegion'
              ? CalculationMethod.Dubai()
              : method === 'MWL'
                ? CalculationMethod.MuslimWorldLeague()
                : CalculationMethod.Other();
  if (method === 'Auto') {
    parameters = countryCode === 'SA' ? CalculationMethod.UmmAlQura()
      : countryCode === 'EG' ? CalculationMethod.Egyptian()
        : countryCode === 'AE' ? CalculationMethod.Dubai()
          : countryCode === 'TR' ? CalculationMethod.Turkey()
            : CalculationMethod.MuslimWorldLeague();
  }
  return parameters;
};

const formatLocalTime = (value: Date | null) => {
  if (!value || Number.isNaN(value.getTime())) return undefined;
  return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
};

const calculateLocalPrayerTimes = (
  coordinates: { latitude: number; longitude: number } | undefined,
  date: Date,
  method: string,
  countryCode: string,
  madhhab: 'standard' | 'hanafi',
  highLatitudeRule: 'none' | 'angleBased' | 'oneSeventh' | 'middleOfTheNight',
  offsets: Partial<Record<'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha', number>>,
) => {
  if (!coordinates || !Number.isFinite(coordinates.latitude) || !Number.isFinite(coordinates.longitude)) return null;
  const parameters = localCalculationParameters(method, countryCode);
  parameters.madhab = madhhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const localCoordinates = new Coordinates(coordinates.latitude, coordinates.longitude);
  parameters.highLatitudeRule = highLatitudeRule === 'angleBased' ? HighLatitudeRule.TwilightAngle
    : highLatitudeRule === 'oneSeventh' ? HighLatitudeRule.SeventhOfTheNight
      : highLatitudeRule === 'middleOfTheNight' ? HighLatitudeRule.MiddleOfTheNight
        : HighLatitudeRule.recommended(localCoordinates);
  const calculated = new PrayerTimes(localCoordinates, date, parameters);
  const rawTimes = {
    Fajr: formatLocalTime(calculated.fajr),
    Sunrise: formatLocalTime(calculated.sunrise),
    Dhuhr: formatLocalTime(calculated.dhuhr),
    Asr: formatLocalTime(calculated.asr),
    Maghrib: formatLocalTime(calculated.maghrib),
    Isha: formatLocalTime(calculated.isha),
  };
  if (!Object.values(rawTimes).every(Boolean)) return null;
  return applyLocalOffsets(rawTimes as Record<keyof typeof rawTimes, string>, offsets);
};

// Fetch or calculate accurate timings.
export async function getAccuratePrayerTimes(
  countryName: string = 'مملكة البحرين',
  cityName: string = 'المنامة',
  method: string = 'Auto',
  date: Date = new Date(),
  coordinates?: { latitude: number; longitude: number },
  madhhab: 'standard' | 'hanafi' = 'standard',
  offsets: Partial<Record<'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha', number>> = {},
  highLatitudeRule: 'none' | 'angleBased' | 'oneSeventh' | 'middleOfTheNight' = 'none',
) {
  const { country, city } = findCountryAndCity(countryName, cityName);
  const requestedCountry = countryName?.trim().toLocaleLowerCase();
  const knownCountry = PRAYER_COUNTRIES.some(c => {
    const ar = c.ar.toLocaleLowerCase();
    const en = c.en.toLocaleLowerCase();
    return Boolean(requestedCountry && (ar === requestedCountry || en === requestedCountry || ar.includes(requestedCountry) || requestedCountry.includes(ar) || en.includes(requestedCountry) || requestedCountry.includes(en)));
  });
  const effectiveCountryCode = knownCountry ? country.code : 'GLOBAL';
  const localCoordinates = coordinates || getBuiltInCityCoordinates(effectiveCountryCode, city.en);
  const timeZone = getTimeZoneForCountry(effectiveCountryCode);
  const calculationDate = dateInTimeZone(date, timeZone);

  // Auto selects the configured regional default. Every other method is
  // explicit and must never be silently replaced when the user travels.
  const useBahrainCalendarMethod = effectiveCountryCode === 'BH' && (method === 'BahrainOfficial' || method === 'Auto');
  const methodId = method === 'Auto'
    ? (COUNTRY_DEFAULT_METHODS[effectiveCountryCode] || METHOD_IDS.MWL)
    : (METHOD_IDS[method] || METHOD_IDS.MWL);
  const cacheKey = prayerCacheKey(country.ar, city.ar, calculationDate, timeZone, `${method}:${madhhab}:${JSON.stringify(offsets)}`, methodId, coordinates, highLatitudeRule);
  // The official calendar page publishes the Zubarah/Bahrain methodology,
  // while the daily table is not a stable public API. Apply the published
  // methodology locally, but label it as a local calculation rather than
  // claiming that it is the official daily table.
  if (useBahrainCalendarMethod) {
    const cachedCalendar = readCachedPrayerTimes(cacheKey);
    if (cachedCalendar?.times) {
      return { ...cachedCalendar, source: 'cached-bahrain-method-calculation' };
    }
    const calendarTimes = applyLocalOffsets(calculateBahrainOfficialTimes(calculationDate), offsets);
    const result = {
      source: 'bahrain-method-calculation',
      sourceUrl: BAHRAIN_OFFICIAL_SOURCE_URL,
      country: country.ar,
      city: coordinates ? 'موقعك الحالي' : city.ar,
      timeZone,
      hijriDate: getHijriDate(calculationDate),
      times: calendarTimes,
    };
    writeCachedPrayerTimes(cacheKey, result);
    return {
      ...result,
    };
  }
  // Do not wait eight seconds for an API that cannot be reached in airplane
  // mode. The local adhan calculation is deterministic and uses the saved
  // GPS position or the built-in coordinates for supported cities.
  if (globalThis.navigator && navigator.onLine === false) {
    const offlineTimes = calculateLocalPrayerTimes(localCoordinates, calculationDate, method, effectiveCountryCode, madhhab, highLatitudeRule, offsets);
    if (offlineTimes) {
      return {
        source: 'local-calculation',
        sourceUrl: 'local://adhan-calculation',
        country: knownCountry ? country.ar : (countryName || country.ar),
        city: coordinates ? 'موقعك الحالي' : city.ar,
        timeZone,
        hijriDate: getHijriDate(calculationDate),
        times: offlineTimes,
      };
    }
  }

  try {
    const datePath = formatApiDate(calculationDate);
    const latitudeAdjustmentMethod = highLatitudeRule === 'angleBased' ? 1 : highLatitudeRule === 'middleOfTheNight' ? 2 : highLatitudeRule === 'oneSeventh' ? 3 : 0;
    const adjustmentQuery = latitudeAdjustmentMethod ? `&latitudeAdjustmentMethod=${latitudeAdjustmentMethod}` : '';
    const endpoint = coordinates
      ? `https://api.aladhan.com/v1/timings/${datePath}?latitude=${encodeURIComponent(coordinates.latitude)}&longitude=${encodeURIComponent(coordinates.longitude)}&method=${methodId}&school=${madhhab === 'hanafi' ? 1 : 0}${adjustmentQuery}`
      : `https://api.aladhan.com/v1/timingsByCity/${datePath}?city=${encodeURIComponent(city.en)}&country=${encodeURIComponent(country.en)}&method=${methodId}&school=${madhhab === 'hanafi' ? 1 : 0}${adjustmentQuery}`;
    const controller = new AbortController();
    const timeout = globalThis.setTimeout(() => controller.abort(), 8000);
    const res = await fetch(endpoint, { signal: controller.signal });
    globalThis.clearTimeout(timeout);
    if (res.ok) {
      const json = await res.json();
      if (json && json.data && json.data.timings) {
        const t = json.data.timings;
        const requiredTimes = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        if (!requiredTimes.every((name) => typeof t[name] === 'string' && /^\d{2}:\d{2}/.test(t[name]))) {
          throw new Error('Prayer API returned an incomplete schedule');
        }
        const result = {
          source: effectiveCountryCode === 'BH' ? 'api-bahrain-gulf' : 'api',
          sourceUrl: endpoint,
          country: knownCountry ? country.ar : (countryName || country.ar),
          city: coordinates ? 'موقعك الحالي' : city.ar,
          timeZone: typeof json.data.meta?.timezone === 'string' ? json.data.meta.timezone : undefined,
          hijriDate: json.data.date?.hijri ? `${json.data.date.hijri.day} ${json.data.date.hijri.month.ar} ${json.data.date.hijri.year} هـ` : getHijriDate(date),
          additionalTimes: {
            Imsak: typeof t.Imsak === 'string' ? t.Imsak.substring(0, 5) : undefined,
            Sunset: typeof t.Sunset === 'string' ? t.Sunset.substring(0, 5) : undefined,
            Midnight: typeof t.Midnight === 'string' ? t.Midnight.substring(0, 5) : undefined,
            Firstthird: typeof t.Firstthird === 'string' ? t.Firstthird.substring(0, 5) : undefined,
            Lastthird: typeof t.Lastthird === 'string' ? t.Lastthird.substring(0, 5) : undefined,
          },
          times: {
            Fajr: t.Fajr.substring(0, 5),
            Sunrise: t.Sunrise.substring(0, 5),
            Dhuhr: t.Dhuhr.substring(0, 5),
            Asr: t.Asr.substring(0, 5),
            Maghrib: t.Maghrib.substring(0, 5),
            Isha: t.Isha.substring(0, 5),
          },
        };
        result.times = applyLocalOffsets(result.times, offsets) as typeof result.times;
        writeCachedPrayerTimes(cacheKey, result);
        return result;
      }
    }
  } catch (err) {
    console.warn('Prayer API offline or unreachable; trying cached data only', err);
  }

  const cached = readCachedPrayerTimes(cacheKey);
  if (cached?.times) {
    return { ...cached, source: 'cached-api' };
  }

  const localTimes = calculateLocalPrayerTimes(localCoordinates, date, method, effectiveCountryCode, madhhab, highLatitudeRule, offsets);
  if (localTimes) {
    return {
      source: 'local-calculation',
      sourceUrl: 'local://adhan-calculation',
      country: knownCountry ? country.ar : (countryName || country.ar),
      city: coordinates ? 'موقعك الحالي' : city.ar,
      timeZone,
      hijriDate: getHijriDate(calculationDate),
      times: localTimes,
    };
  }

  throw new Error('لا توجد مواقيت موثوقة لهذا اليوم. اتصل بالإنترنت ثم أعد المحاولة.');
}
