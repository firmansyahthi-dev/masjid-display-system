
import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
} from 'adhan';

export interface PrayerCalculationInput {
  latitude: number;
  longitude: number;
  date?: string;
  timezone?: string;

  fajrAngle?: number;
  ishaAngle?: number;

  iqamah?: {
    subuh: number;
    dzuhur: number;
    ashar: number;
    maghrib: number;
    isya: number;
  };

  correction?: {
    subuh: number;
    syuruq: number;
    dzuhur: number;
    ashar: number;
    maghrib: number;
    isya: number;
  };
}

const DEFAULT_CORRECTION = {
  subuh: 0,
  syuruq: 0,
  dzuhur: 0,
  ashar: 0,
  maghrib: 0,
  isya: 0,
};

function getTodayInTimezone(timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function createCalculationDate(dateString: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (!match) {
    throw new Error('Format tanggal harus YYYY-MM-DD');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day, 12, 0, 0);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error('Tanggal tidak valid');
  }

  return date;
}

function formatPrayerTime(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

// ========================================
// TERAPKAN KOREKSI WAKTU
// ========================================

function applyCorrection(date: Date, correctionMinutes: number): Date {
  return new Date(
    date.getTime() + correctionMinutes * 60 * 1000
  );
}

export function calculatePrayerSchedule(input: PrayerCalculationInput) {
  const { latitude, longitude } = input;

  const timezone = input.timezone || 'Asia/Jakarta';

  // --------------------------------------
  // VALIDASI KOORDINAT
  // --------------------------------------

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error('Latitude tidak valid');
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('Longitude tidak valid');
  }

  // --------------------------------------
  // VALIDASI TIMEZONE
  // --------------------------------------

  try {
    new Intl.DateTimeFormat('id-ID', {
      timeZone: timezone,
    });
  } catch {
    throw new Error(`Zona waktu tidak valid: ${timezone}`);
  }

  // --------------------------------------
  // VALIDASI SUDUT PERHITUNGAN
  // --------------------------------------

  const fajrAngle = input.fajrAngle ?? 20;
  const ishaAngle = input.ishaAngle ?? 18;

  if (!Number.isFinite(fajrAngle) || fajrAngle <= 0 || fajrAngle > 30) {
    throw new Error('Sudut Subuh harus lebih dari 0 sampai 30 derajat');
  }

  if (!Number.isFinite(ishaAngle) || ishaAngle <= 0 || ishaAngle > 30) {
    throw new Error('Sudut Isya harus lebih dari 0 sampai 30 derajat');
  }

  // --------------------------------------
  // TANGGAL PERHITUNGAN
  // --------------------------------------

  const dateString = input.date || getTodayInTimezone(timezone);

  const calculationDate = createCalculationDate(dateString);

  // --------------------------------------
  // METODE PERHITUNGAN CUSTOM
  // --------------------------------------

  const params = CalculationMethod.Other();

  params.fajrAngle = fajrAngle;
  params.ishaAngle = ishaAngle;

  // Madhab Syafi'i
  params.madhab = Madhab.Shafi;

  const coordinates = new Coordinates(latitude, longitude);

  const prayerTimes = new PrayerTimes(
    coordinates,
    calculationDate,
    params
  );

  // --------------------------------------
  // PENGATURAN IQAMAH
  // --------------------------------------

  const iqamah = {
    subuh: input.iqamah?.subuh ?? 10,
    dzuhur: input.iqamah?.dzuhur ?? 10,
    ashar: input.iqamah?.ashar ?? 10,
    maghrib: input.iqamah?.maghrib ?? 10,
    isya: input.iqamah?.isya ?? 10,
  };

  // --------------------------------------
  // PENGATURAN KOREKSI WAKTU
  // --------------------------------------

  const correction = {
    subuh: input.correction?.subuh ?? DEFAULT_CORRECTION.subuh,
    syuruq: input.correction?.syuruq ?? DEFAULT_CORRECTION.syuruq,
    dzuhur: input.correction?.dzuhur ?? DEFAULT_CORRECTION.dzuhur,
    ashar: input.correction?.ashar ?? DEFAULT_CORRECTION.ashar,
    maghrib: input.correction?.maghrib ?? DEFAULT_CORRECTION.maghrib,
    isya: input.correction?.isya ?? DEFAULT_CORRECTION.isya,
  };

  // Validasi koreksi: -30 sampai +30 menit
  for (const [key, value] of Object.entries(correction)) {
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < -30 ||
      value > 30
    ) {
      throw new Error(
        `Koreksi ${key.toUpperCase()} harus berupa bilangan bulat antara -30 sampai +30 menit`
      );
    }
  }

  // --------------------------------------
  // TERAPKAN KOREKSI KE HASIL ADHAN JS
  // --------------------------------------

  const correctedPrayerTimes = {
    subuh: applyCorrection(prayerTimes.fajr, correction.subuh),
    syuruq: applyCorrection(prayerTimes.sunrise, correction.syuruq),
    dzuhur: applyCorrection(prayerTimes.dhuhr, correction.dzuhur),
    ashar: applyCorrection(prayerTimes.asr, correction.ashar),
    maghrib: applyCorrection(prayerTimes.maghrib, correction.maghrib),
    isya: applyCorrection(prayerTimes.isha, correction.isya),
  };

  // --------------------------------------
  // SUSUN JADWAL SHOLAT
  // --------------------------------------

  const prayers = [
    {
      name: 'SUBUH',
      time: formatPrayerTime(correctedPrayerTimes.subuh, timezone),
      iqamah: iqamah.subuh,
      isPrayer: true,
    },
    {
      name: 'SYURUQ',
      time: formatPrayerTime(correctedPrayerTimes.syuruq, timezone),
      isPrayer: false,
    },
    {
      name: 'DZUHUR',
      time: formatPrayerTime(correctedPrayerTimes.dzuhur, timezone),
      iqamah: iqamah.dzuhur,
      isPrayer: true,
    },
    {
      name: 'ASHAR',
      time: formatPrayerTime(correctedPrayerTimes.ashar, timezone),
      iqamah: iqamah.ashar,
      isPrayer: true,
    },
    {
      name: 'MAGHRIB',
      time: formatPrayerTime(correctedPrayerTimes.maghrib, timezone),
      iqamah: iqamah.maghrib,
      isPrayer: true,
    },
    {
      name: 'ISYA',
      time: formatPrayerTime(correctedPrayerTimes.isya, timezone),
      iqamah: iqamah.isya,
      isPrayer: true,
    },
  ];

  // --------------------------------------
  // HASIL JADWAL
  // --------------------------------------

  return {
    date: dateString,
    timezone,

    calculation: {
      method: 'CUSTOM',
      madhab: 'SHAFI',
      fajrAngle,
      ishaAngle,
      correction,
    },

    prayers,
  };
}
