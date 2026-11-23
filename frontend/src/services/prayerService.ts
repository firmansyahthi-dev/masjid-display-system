export interface PrayerIqamah {
  subuh: number;
  dzuhur: number;
  ashar: number;
  maghrib: number;
  isya: number;
}

export interface PrayerSettings {
  tenantId: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  calculationMethod: 'CUSTOM';
  fajrAngle: number;
  ishaAngle: number;
  madhab: 'SHAFI';
  iqamah: PrayerIqamah;
  updatedAt?: string;
  correction: {
  subuh: number;
  syuruq: number;
  dzuhur: number;
  ashar: number;
  maghrib: number;
  isya: number;
};
}

export interface PrayerItem {
  name: string;
  time: string;
  iqamah?: number;
  isPrayer: boolean;
}

export interface PrayerScheduleData {
  date: string;
  timezone: string;
  calculation: {
    method: string;
    madhab: string;
    fajrAngle: number;
    ishaAngle: number;
  };
  prayers: PrayerItem[];
}

type PrayerSettingsPayload = Omit<
  PrayerSettings,
  'tenantId' | 'calculationMethod' | 'madhab' | 'updatedAt'
>;

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(
  /\/+$/,
  ''
);

async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, options);

  let result: ApiResponse<T>;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error('Respons backend tidak valid');
  }

  if (!response.ok || !result.success || result.data === undefined) {
    throw new Error(result.message || 'Gagal berkomunikasi dengan backend');
  }

  return result.data;
}

// Mengambil konfigurasi jadwal
export function getPrayerSettings(tenantId: string): Promise<PrayerSettings> {
  return apiRequest(`/api/prayer/${encodeURIComponent(tenantId)}/settings`);
}

// Menyimpan koordinat, metode Custom, dan iqamah
export function updatePrayerSettings(
  tenantId: string,
  settings: PrayerSettingsPayload
): Promise<PrayerSettings> {
  return apiRequest(`/api/prayer/${encodeURIComponent(tenantId)}/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(settings),
  });
}

// Menghitung jadwal sholat secara lokal dengan Adhan JS
export function getPrayerSchedule(
  tenantId: string,
  date?: string
): Promise<PrayerScheduleData> {
  const params = new URLSearchParams();

  if (date) {
    params.set('date', date);
  }

  const query = params.toString();

  return apiRequest(
    `/api/prayer/${encodeURIComponent(tenantId)}/schedule${
      query ? `?${query}` : ''
    }`
  );
}
