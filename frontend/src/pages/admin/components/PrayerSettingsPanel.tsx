
import { useEffect, useState, type FormEvent } from 'react';

import {
  getPrayerSettings,
  updatePrayerSettings,
  getPrayerSchedule,
  type PrayerSettings,
  type PrayerScheduleData,
} from '../../../services/prayerService';

interface Props {
  tenantId: string;
}

type CorrectionKey =
  | 'subuh'
  | 'syuruq'
  | 'dzuhur'
  | 'ashar'
  | 'maghrib'
  | 'isya';

type PrayerForm = {
  latitude: string;
  longitude: string;
  timezone: string;
  fajrAngle: string;
  ishaAngle: string;
  iqamah: {
    subuh: string;
    dzuhur: string;
    ashar: string;
    maghrib: string;
    isya: string;
  };
  correction: Record<CorrectionKey, string>;
};

const DEFAULT_CORRECTION = {
  subuh: 0,
  syuruq: 0,
  dzuhur: 0,
  ashar: 0,
  maghrib: 0,
  isya: 0,
};

const correctionFields: {
  key: CorrectionKey;
  label: string;
}[] = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'syuruq', label: 'Syuruq' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

const timezones = [
  { value: 'Asia/Jakarta', label: 'WIB - Asia/Jakarta' },
  { value: 'Asia/Makassar', label: 'WITA - Asia/Makassar' },
  { value: 'Asia/Jayapura', label: 'WIT - Asia/Jayapura' },
];

function createForm(data: PrayerSettings): PrayerForm {
  return {
    latitude: data.latitude === null ? '' : String(data.latitude),
    longitude: data.longitude === null ? '' : String(data.longitude),
    timezone: data.timezone,
    fajrAngle: String(data.fajrAngle),
    ishaAngle: String(data.ishaAngle),

    iqamah: {
      subuh: String(data.iqamah.subuh),
      dzuhur: String(data.iqamah.dzuhur),
      ashar: String(data.iqamah.ashar),
      maghrib: String(data.iqamah.maghrib),
      isya: String(data.iqamah.isya),
    },

    correction: {
      subuh: String(data.correction?.subuh ?? 0),
      syuruq: String(data.correction?.syuruq ?? 0),
      dzuhur: String(data.correction?.dzuhur ?? 0),
      ashar: String(data.correction?.ashar ?? 0),
      maghrib: String(data.correction?.maghrib ?? 0),
      isya: String(data.correction?.isya ?? 0),
    },
  };
}

export default function PrayerSettingsPanel({ tenantId }: Props) {
  const [form, setForm] = useState<PrayerForm | null>(null);
  const [schedule, setSchedule] = useState<PrayerScheduleData | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // ========================================
  // LOAD PENGATURAN
  // ========================================

  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      try {
        const data = await getPrayerSettings(tenantId);

        if (mounted) {
          setForm(createForm(data));
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal mengambil pengaturan jadwal'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      mounted = false;
    };
  }, [tenantId]);

  // ========================================
  // UPDATE FIELD UMUM
  // ========================================

  function updateField<K extends keyof Omit<PrayerForm, 'iqamah' | 'correction'>>(
    key: K,
    value: string
  ) {
    setForm((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  // ========================================
  // UPDATE IQAMAH
  // ========================================

  function updateIqamah(
    key: keyof PrayerForm['iqamah'],
    value: string
  ) {
    setForm((current) =>
      current
        ? {
            ...current,
            iqamah: {
              ...current.iqamah,
              [key]: value,
            },
          }
        : current
    );
  }

  // ========================================
  // UPDATE KOREKSI WAKTU
  // ========================================

  function updateCorrection(key: CorrectionKey, value: string) {
    setForm((current) =>
      current
        ? {
            ...current,
            correction: {
              ...current.correction,
              [key]: value,
            },
          }
        : current
    );
  }

  // ========================================
  // SIMPAN PENGATURAN
  // ========================================

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    setError('');
    setMessage('');
    setSchedule(null);

    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const fajrAngle = Number(form.fajrAngle);
    const ishaAngle = Number(form.ishaAngle);

    // --------------------------------------
    // VALIDASI KOORDINAT
    // --------------------------------------

    if (!form.latitude.trim() || !form.longitude.trim()) {
      setError('Latitude dan longitude wajib diisi.');
      return;
    }

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      setError('Latitude harus berada di antara -90 dan 90.');
      return;
    }

    if (
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError('Longitude harus berada di antara -180 dan 180.');
      return;
    }

    // --------------------------------------
    // VALIDASI SUDUT PERHITUNGAN
    // --------------------------------------

    if (
      !Number.isFinite(fajrAngle) ||
      fajrAngle <= 0 ||
      fajrAngle > 30 ||
      !Number.isFinite(ishaAngle) ||
      ishaAngle <= 0 ||
      ishaAngle > 30
    ) {
      setError(
        'Sudut Subuh dan Isya harus lebih dari 0 sampai 30 derajat.'
      );
      return;
    }

    // --------------------------------------
    // VALIDASI IQAMAH
    // --------------------------------------

    const iqamah = {
      subuh: Number(form.iqamah.subuh),
      dzuhur: Number(form.iqamah.dzuhur),
      ashar: Number(form.iqamah.ashar),
      maghrib: Number(form.iqamah.maghrib),
      isya: Number(form.iqamah.isya),
    };

    if (
      Object.values(iqamah).some(
        (value) =>
          !Number.isInteger(value) ||
          value < 1 ||
          value > 120
      )
    ) {
      setError(
        'Durasi Iqamah harus berupa bilangan bulat 1–120 menit.'
      );
      return;
    }

    // --------------------------------------
    // VALIDASI KOREKSI WAKTU
    // --------------------------------------

    const correction = {
      subuh: Number(form.correction.subuh),
      syuruq: Number(form.correction.syuruq),
      dzuhur: Number(form.correction.dzuhur),
      ashar: Number(form.correction.ashar),
      maghrib: Number(form.correction.maghrib),
      isya: Number(form.correction.isya),
    };

    for (const field of correctionFields) {
      const value = correction[field.key];

      if (
        !Number.isInteger(value) ||
        value < -30 ||
        value > 30
      ) {
        setError(
          `Koreksi ${field.label} harus berupa bilangan bulat antara -30 sampai +30 menit.`
        );
        return;
      }
    }

    // --------------------------------------
    // SIMPAN KE BACKEND
    // --------------------------------------

    try {
      setSaving(true);

      const saved = await updatePrayerSettings(tenantId, {
        latitude,
        longitude,
        timezone: form.timezone,
        fajrAngle,
        ishaAngle,
        iqamah,
        correction,
      });

      setForm(createForm(saved));
      setMessage('Pengaturan jadwal sholat berhasil disimpan.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan'
      );
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // HITUNG JADWAL SHOLAT
  // ========================================

  async function handleCalculate() {
    setError('');
    setMessage('');
    setSchedule(null);

    try {
      setCalculating(true);

      const result = await getPrayerSchedule(tenantId);

      setSchedule(result);
      setMessage('Jadwal sholat berhasil dihitung oleh Adhan JS.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menghitung jadwal sholat'
      );
    } finally {
      setCalculating(false);
    }
  }

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="admin-panel">
        Memuat pengaturan jadwal sholat...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="admin-panel admin-form-error">
        {error || 'Pengaturan jadwal belum tersedia.'}
      </div>
    );
  }

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <div className="prayer-settings-page">
      <section className="admin-panel">
        <div className="prayer-settings-heading">
          <div>
            <h3>Lokasi dan Metode Perhitungan</h3>
            <p>Masukkan koordinat aktual lokasi masjid.</p>
          </div>

          <span className="prayer-method-badge">
            Adhan JS · Custom · Syafi'i
          </span>
        </div>

        <form onSubmit={handleSave}>
          {/* LOKASI MASJID */}

          <div className="prayer-settings-grid">
            <div className="prayer-field">
              <label htmlFor="prayer-latitude">Latitude</label>

              <input
                id="prayer-latitude"
                type="number"
                step="any"
                min="-90"
                max="90"
                value={form.latitude}
                onChange={(e) =>
                  updateField('latitude', e.target.value)
                }
                placeholder="-6.xxxxxx"
                required
              />
            </div>

            <div className="prayer-field">
              <label htmlFor="prayer-longitude">Longitude</label>

              <input
                id="prayer-longitude"
                type="number"
                step="any"
                min="-180"
                max="180"
                value={form.longitude}
                onChange={(e) =>
                  updateField('longitude', e.target.value)
                }
                placeholder="106.xxxxxx"
                required
              />
            </div>

            <div className="prayer-field prayer-field-full">
              <label htmlFor="prayer-timezone">Zona Waktu</label>

              <select
                id="prayer-timezone"
                value={form.timezone}
                onChange={(e) =>
                  updateField('timezone', e.target.value)
                }
              >
                {timezones.map((timezone) => (
                  <option
                    key={timezone.value}
                    value={timezone.value}
                  >
                    {timezone.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="prayer-help">
            Buka Google Maps, klik kanan tepat pada posisi masjid,
            kemudian salin angka latitude dan longitude.
          </p>

          <div className="prayer-section-divider" />

          {/* METODE PERHITUNGAN */}

          <h3>Metode Perhitungan Custom</h3>

          <div className="prayer-settings-grid">
            <div className="prayer-field">
              <label htmlFor="prayer-fajr-angle">
                Sudut Subuh (derajat)
              </label>

              <input
                id="prayer-fajr-angle"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={form.fajrAngle}
                onChange={(e) =>
                  updateField('fajrAngle', e.target.value)
                }
                required
              />
            </div>

            <div className="prayer-field">
              <label htmlFor="prayer-isha-angle">
                Sudut Isya (derajat)
              </label>

              <input
                id="prayer-isha-angle"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={form.ishaAngle}
                onChange={(e) =>
                  updateField('ishaAngle', e.target.value)
                }
                required
              />
            </div>
          </div>

          <p className="prayer-fixed-method">
            Madhab Asar: <strong>Syafi'i</strong>
          </p>

          <div className="prayer-section-divider" />

          {/* PENGATURAN IQAMAH */}

          <h3>Durasi Iqamah</h3>

          <p className="prayer-help">
            Masukkan waktu tunggu setelah Adzan dalam satuan menit.
          </p>

          <div className="prayer-settings-grid prayer-iqamah-grid">
            {(
              [
                ['subuh', 'Subuh'],
                ['dzuhur', 'Dzuhur'],
                ['ashar', 'Ashar'],
                ['maghrib', 'Maghrib'],
                ['isya', 'Isya'],
              ] as const
            ).map(([key, label]) => (
              <div className="prayer-field" key={key}>
                <label htmlFor={`iqamah-${key}`}>
                  {label}
                </label>

                <div className="prayer-number-unit">
                  <input
                    id={`iqamah-${key}`}
                    type="number"
                    min="1"
                    max="120"
                    step="1"
                    value={form.iqamah[key]}
                    onChange={(e) =>
                      updateIqamah(key, e.target.value)
                    }
                    required
                  />

                  <span>menit</span>
                </div>
              </div>
            ))}
          </div>

          <div className="prayer-section-divider" />

          {/* KOREKSI JADWAL SHOLAT */}

          <div className="prayer-settings-heading">
            <div>
              <h3>Koreksi Jadwal Sholat</h3>
              <p>
                Sesuaikan waktu hasil perhitungan Adhan JS
                berdasarkan kebutuhan masjid.
              </p>
            </div>
          </div>

          <div className="prayer-correction-info">
            <strong>Petunjuk koreksi waktu</strong>

            <p>
              Nilai positif (+) berarti waktu dimundurkan
              atau menjadi lebih lambat.
            </p>

            <p>
              Nilai negatif (-) berarti waktu dimajukan
              atau menjadi lebih awal.
            </p>

            <small>
              Rentang koreksi: -30 sampai +30 menit.
              Nilai awal setiap jadwal adalah 0 menit.
            </small>
          </div>

          <div className="prayer-settings-grid prayer-correction-grid">
            {correctionFields.map(({ key, label }) => (
              <div className="prayer-field" key={key}>
                <label htmlFor={`correction-${key}`}>
                  {label}
                </label>

                <div className="prayer-number-unit">
                  <input
                    id={`correction-${key}`}
                    type="number"
                    min="-30"
                    max="30"
                    step="1"
                    value={form.correction[key]}
                    onChange={(e) =>
                      updateCorrection(key, e.target.value)
                    }
                    required
                  />

                  <span>menit</span>
                </div>
              </div>
            ))}
          </div>

          {/* PESAN */}

          {message && (
            <div className="admin-form-success" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="admin-form-error" role="alert">
              {error}
            </div>
          )}

          {/* TOMBOL AKSI */}

          <div className="prayer-form-actions">
            <button
              type="submit"
              className="admin-save-button"
              disabled={saving || calculating}
            >
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>

            <button
              type="button"
              className="prayer-preview-button"
              onClick={handleCalculate}
              disabled={
                saving ||
                calculating ||
                !form.latitude.trim() ||
                !form.longitude.trim()
              }
            >
              {calculating
                ? 'Menghitung...'
                : 'Hitung Jadwal Hari Ini'}
            </button>
          </div>
        </form>
      </section>

      {/* PRATINJAU JADWAL */}

      {schedule && (
        <section className="admin-panel prayer-preview-panel">
          <div className="prayer-settings-heading">
            <div>
              <h3>Pratinjau Jadwal Sholat</h3>
              <p>
                {schedule.date} · {schedule.timezone}
              </p>
            </div>

            <span className="prayer-method-badge">
              {schedule.calculation.method}
            </span>
          </div>

          <div className="prayer-preview-grid">
            {schedule.prayers.map((prayer) => (
              <div
                className="prayer-preview-card"
                key={prayer.name}
              >
                <span>{prayer.name}</span>
                <strong>{prayer.time}</strong>

                {prayer.isPrayer && (
                  <small>
                    Iqamah {prayer.iqamah} menit
                  </small>
                )}

                {!prayer.isPrayer && (
                  <small>Terbit matahari</small>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
