const API_BASE_URL = 'https://api.myquran.com/v3/sholat';

type JsonRecord = Record<string, unknown>;

export interface PrayerLocation {
  id: string;
  name: string;
  province: string;
}

export interface PrayerScheduleData {
  date: string;
  prayers: {
    name: string;
    time: string;
    iqamah?: number;
    isPrayer: boolean;
  }[];
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(object: JsonRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = object[key];

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }

    if (typeof value === 'number') {
      return String(value);
    }
  }

  return null;
}

async function fetchApi(url: string): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    const cause =
      error instanceof Error
        ? (error as Error & { cause?: unknown }).cause
        : undefined;

    const detail =
      cause instanceof Error
        ? `${cause.name}: ${cause.message}`
        : error instanceof Error
        ? error.message
        : String(error);

    console.error('Koneksi API myQuran gagal:', {
      url,
      error,
      cause,
    });

    throw new Error(`Gagal terhubung ke myQuran: ${detail}`);
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `API myQuran memberikan respons bukan JSON. HTTP ${response.status}`
    );
  }

  if (!response.ok) {
    const message = isRecord(result) ? readString(result, ['message']) : null;

    throw new Error(message || `API myQuran gagal (HTTP ${response.status})`);
  }

  if (!isRecord(result) || result.status !== true) {
    const message = isRecord(result) ? readString(result, ['message']) : null;

    throw new Error(message || 'Respons API myQuran tidak valid');
  }

  return result;
}

// ========================================
// PENCARIAN LOKASI
// ========================================

export async function searchPrayerLocations(
  keyword: string
): Promise<PrayerLocation[]> {
  const url = `${API_BASE_URL}/kabkota/cari/${encodeURIComponent(keyword)}`;

  const response = await fetchApi(url);

  if (!isRecord(response) || !Array.isArray(response.data)) {
    throw new Error('Format daftar lokasi dari API tidak valid');
  }

  return response.data
    .filter(isRecord)
    .map((item) => ({
      id: readString(item, ['id', 'location_id', 'kode']) ?? '',
      name: readString(item, ['lokasi', 'kabkota', 'nama', 'name']) ?? '',
      province: readString(item, ['provinsi', 'province']) ?? '',
    }))
    .filter((item) => item.id !== '' && item.name !== '');
}

// ========================================
// PARSING JADWAL
// ========================================

function readTime(object: JsonRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = object[key];

    if (typeof value === 'string') {
      const match = value.trim().match(/^(\d{1,2}):(\d{2})/);

      if (match) {
        const hour = Number(match[1]);
        const minute = Number(match[2]);

        if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
          return `${String(hour).padStart(2, '0')}:${String(minute).padStart(
            2,
            '0'
          )}`;
        }
      }
    }
  }

  return null;
}

function hasPrayerTimes(object: JsonRecord): boolean {
  return Boolean(
    readTime(object, ['subuh', 'shubuh', 'fajr']) &&
      readTime(object, ['terbit', 'syuruq', 'sunrise']) &&
      readTime(object, ['dzuhur', 'dhuhr']) &&
      readTime(object, ['ashar', 'asr']) &&
      readTime(object, ['maghrib']) &&
      readTime(object, ['isya', 'isha'])
  );
}

function resolveDailyData(data: JsonRecord, date: string): JsonRecord | null {
  const jadwal = data.jadwal;

  if (isRecord(jadwal)) {
    if (hasPrayerTimes(jadwal)) {
      return jadwal;
    }

    // Beberapa format respons menyimpan jadwal
    // berdasarkan tanggal sebagai key.
    if (isRecord(jadwal[date]) && hasPrayerTimes(jadwal[date] as JsonRecord)) {
      return jadwal[date] as JsonRecord;
    }

    for (const value of Object.values(jadwal)) {
      if (isRecord(value) && hasPrayerTimes(value)) {
        return value;
      }
    }
  }

  if (hasPrayerTimes(data)) {
    return data;
  }

  return null;
}

// ========================================
// AMBIL JADWAL DARI API
// ========================================

export async function fetchPrayerSchedule(
  locationId: string,
  date: string,
  timezone: string,
  iqamah: Record<string, number>
): Promise<PrayerScheduleData> {
  const url =
    `${API_BASE_URL}/jadwal/${encodeURIComponent(locationId)}/` +
    `${date}?tz=${encodeURIComponent(timezone)}`;

  const response = await fetchApi(url);

  if (!isRecord(response) || !isRecord(response.data)) {
    throw new Error('Data jadwal sholat tidak tersedia');
  }

  const dailyData = resolveDailyData(response.data, date);

  if (!dailyData) {
    throw new Error('Format jadwal sholat dari API tidak dikenali');
  }

  const subuh = readTime(dailyData, ['subuh', 'shubuh', 'fajr']);
  const syuruq = readTime(dailyData, ['terbit', 'syuruq', 'sunrise']);
  const dzuhur = readTime(dailyData, ['dzuhur', 'dhuhr']);
  const ashar = readTime(dailyData, ['ashar', 'asr']);
  const maghrib = readTime(dailyData, ['maghrib']);
  const isya = readTime(dailyData, ['isya', 'isha']);

  if (!subuh || !syuruq || !dzuhur || !ashar || !maghrib || !isya) {
    throw new Error('Ada waktu sholat yang tidak lengkap dari API');
  }

  return {
    date,
    prayers: [
      { name: 'SUBUH', time: subuh, iqamah: iqamah.subuh, isPrayer: true },
      { name: 'SYURUQ', time: syuruq, isPrayer: false },
      { name: 'DZUHUR', time: dzuhur, iqamah: iqamah.dzuhur, isPrayer: true },
      { name: 'ASHAR', time: ashar, iqamah: iqamah.ashar, isPrayer: true },
      {
        name: 'MAGHRIB',
        time: maghrib,
        iqamah: iqamah.maghrib,
        isPrayer: true,
      },
      { name: 'ISYA', time: isya, iqamah: iqamah.isya, isPrayer: true },
    ],
  };
}
