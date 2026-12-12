import { AppSettings } from '../types';

export const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
export type ScheduledPrayerName = typeof PRAYER_NAMES[number];

export const PRAYER_NAMES_AR: Record<ScheduledPrayerName, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

/** Per-prayer iqama settings are independent from the adhan time. */
export const getIqamaMinutes = (settings: Pick<AppSettings, 'iqamaMinutes' | 'iqamaOffsets'>, prayerName: string) => {
  const configured = settings.iqamaOffsets?.[prayerName as ScheduledPrayerName];
  const value = configured ?? settings.iqamaMinutes ?? 10;
  return Math.max(0, Math.min(180, Number.isFinite(value) ? value : 10));
};
