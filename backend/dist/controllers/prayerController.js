import db, { saveDatabase } from '../config/database.js';
import { getSingleRouteParam } from '../utils/routeParams.js';
import { calculatePrayerSchedule } from '../services/prayerCalculationService.js';
const DEFAULT_IQAMAH = {
    subuh: 10,
    dzuhur: 10,
    ashar: 10,
    maghrib: 10,
    isya: 10,
};
const DEFAULT_CORRECTION = {
    subuh: 0,
    syuruq: 0,
    dzuhur: 0,
    ashar: 0,
    maghrib: 0,
    isya: 0,
};
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function readOne(sql, params = []) {
    const result = db.exec(sql, params);
    if (!result.length || !result[0].values.length) {
        return null;
    }
    return Object.fromEntries(result[0].columns.map((column, index) => [
        column,
        result[0].values[0][index],
    ]));
}
function getTenant(tenantId) {
    return readOne('SELECT tenant_id, status FROM tenants WHERE tenant_id = ? LIMIT 1', [tenantId]);
}
// ========================================
// PASTIKAN PENGATURAN MASJID TERSEDIA
// ========================================
function ensureSettings(tenantId) {
    const existing = readOne('SELECT tenant_id FROM prayer_settings WHERE tenant_id = ?', [tenantId]);
    if (!existing) {
        db.run(`
        INSERT OR IGNORE INTO prayer_settings (
          tenant_id,
          latitude,
          longitude,
          timezone,
          fajr_angle,
          isha_angle,
          madhab,
          iqamah_json,
          correction_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
            tenantId,
            null,
            null,
            'Asia/Jakarta',
            20,
            18,
            'SHAFI',
            JSON.stringify(DEFAULT_IQAMAH),
            JSON.stringify(DEFAULT_CORRECTION),
        ]);
        saveDatabase();
    }
}
// ========================================
// AMBIL PENGATURAN JADWAL MASJID
// ========================================
function getSettings(tenantId) {
    ensureSettings(tenantId);
    const row = readOne(`
      SELECT
        tenant_id,
        latitude,
        longitude,
        timezone,
        fajr_angle,
        isha_angle,
        madhab,
        iqamah_json,
        correction_json,
        updated_at
      FROM prayer_settings
      WHERE tenant_id = ?
      LIMIT 1
    `, [tenantId]);
    if (!row) {
        return null;
    }
    // --------------------------------------
    // BACA PENGATURAN IQAMAH
    // --------------------------------------
    let iqamah = { ...DEFAULT_IQAMAH };
    try {
        const parsed = JSON.parse(String(row.iqamah_json));
        if (isRecord(parsed)) {
            for (const key of Object.keys(DEFAULT_IQAMAH)) {
                const value = parsed[key];
                if (typeof value === 'number' &&
                    Number.isInteger(value) &&
                    value >= 1 &&
                    value <= 120) {
                    iqamah[key] = value;
                }
            }
        }
    }
    catch {
        // Gunakan pengaturan iqamah default.
    }
    // --------------------------------------
    // BACA KOREKSI WAKTU SHOLAT
    // --------------------------------------
    let correction = { ...DEFAULT_CORRECTION };
    try {
        const parsed = JSON.parse(String(row.correction_json));
        if (isRecord(parsed)) {
            for (const key of Object.keys(DEFAULT_CORRECTION)) {
                const value = parsed[key];
                if (typeof value === 'number' &&
                    Number.isInteger(value) &&
                    value >= -30 &&
                    value <= 30) {
                    correction[key] = value;
                }
            }
        }
    }
    catch {
        // Gunakan koreksi waktu default.
    }
    return {
        tenantId,
        latitude: typeof row.latitude === 'number' ? row.latitude : null,
        longitude: typeof row.longitude === 'number' ? row.longitude : null,
        timezone: String(row.timezone || 'Asia/Jakarta'),
        calculationMethod: 'CUSTOM',
        fajrAngle: Number(row.fajr_angle ?? 20),
        ishaAngle: Number(row.isha_angle ?? 18),
        madhab: 'SHAFI',
        iqamah,
        correction,
        updatedAt: row.updated_at,
    };
}
// ========================================
// VALIDASI ZONA WAKTU
// ========================================
function isValidTimezone(timezone) {
    try {
        new Intl.DateTimeFormat('id-ID', {
            timeZone: timezone,
        });
        return true;
    }
    catch {
        return false;
    }
}
// ========================================
// TANGGAL BERDASARKAN ZONA WAKTU MASJID
// ========================================
function getDateInTimezone(timezone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}
// ========================================
// VALIDASI FORMAT TANGGAL
// ========================================
function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (!Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value);
}
// ========================================
// GET PENGATURAN JADWAL
// ========================================
export function getPrayerSettings(req, res) {
    try {
        const tenantId = getSingleRouteParam(req.params.tenantId);
        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: 'Tenant ID tidak valid',
            });
        }
        const tenant = getTenant(tenantId);
        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: 'Masjid tidak ditemukan',
            });
        }
        if (tenant.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Masjid sedang tidak aktif',
            });
        }
        return res.status(200).json({
            success: true,
            data: getSettings(tenantId),
        });
    }
    catch (error) {
        console.error('Gagal mengambil pengaturan jadwal:', error);
        return res.status(500).json({
            success: false,
            message: 'Gagal mengambil pengaturan jadwal',
        });
    }
}
// ========================================
// UPDATE PENGATURAN JADWAL
// ========================================
export function updatePrayerSettings(req, res) {
    try {
        const tenantId = getSingleRouteParam(req.params.tenantId);
        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: 'Tenant ID tidak valid',
            });
        }
        const tenant = getTenant(tenantId);
        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: 'Masjid tidak ditemukan',
            });
        }
        if (tenant.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Masjid sedang tidak aktif',
            });
        }
        const current = getSettings(tenantId);
        const body = isRecord(req.body) ? req.body : {};
        // --------------------------------------
        // KOORDINAT MASJID
        // --------------------------------------
        const latitude = body.latitude !== undefined ? body.latitude : current?.latitude;
        const longitude = body.longitude !== undefined ? body.longitude : current?.longitude;
        if (typeof latitude !== 'number' ||
            !Number.isFinite(latitude) ||
            latitude < -90 ||
            latitude > 90) {
            return res.status(400).json({
                success: false,
                message: 'Latitude harus berupa angka antara -90 dan 90',
            });
        }
        if (typeof longitude !== 'number' ||
            !Number.isFinite(longitude) ||
            longitude < -180 ||
            longitude > 180) {
            return res.status(400).json({
                success: false,
                message: 'Longitude harus berupa angka antara -180 dan 180',
            });
        }
        // --------------------------------------
        // ZONA WAKTU
        // --------------------------------------
        const timezone = typeof body.timezone === 'string' && body.timezone.trim()
            ? body.timezone.trim()
            : current?.timezone ?? 'Asia/Jakarta';
        if (!isValidTimezone(timezone)) {
            return res.status(400).json({
                success: false,
                message: 'Zona waktu tidak valid',
            });
        }
        // --------------------------------------
        // SUDUT PERHITUNGAN ADHAN JS
        // --------------------------------------
        const fajrAngle = body.fajrAngle !== undefined ? body.fajrAngle : current?.fajrAngle ?? 20;
        const ishaAngle = body.ishaAngle !== undefined ? body.ishaAngle : current?.ishaAngle ?? 18;
        if (typeof fajrAngle !== 'number' ||
            !Number.isFinite(fajrAngle) ||
            fajrAngle <= 0 ||
            fajrAngle > 30) {
            return res.status(400).json({
                success: false,
                message: 'Sudut Subuh harus lebih dari 0 sampai 30 derajat',
            });
        }
        if (typeof ishaAngle !== 'number' ||
            !Number.isFinite(ishaAngle) ||
            ishaAngle <= 0 ||
            ishaAngle > 30) {
            return res.status(400).json({
                success: false,
                message: 'Sudut Isya harus lebih dari 0 sampai 30 derajat',
            });
        }
        // --------------------------------------
        // PENGATURAN IQAMAH
        // --------------------------------------
        const iqamahInput = isRecord(body.iqamah)
            ? body.iqamah
            : current?.iqamah ?? DEFAULT_IQAMAH;
        if (!isRecord(iqamahInput)) {
            return res.status(400).json({
                success: false,
                message: 'Format iqamah tidak valid',
            });
        }
        const iqamah = { ...DEFAULT_IQAMAH };
        for (const key of Object.keys(DEFAULT_IQAMAH)) {
            const value = iqamahInput[key];
            if (typeof value !== 'number' ||
                !Number.isInteger(value) ||
                value < 1 ||
                value > 120) {
                return res.status(400).json({
                    success: false,
                    message: `Durasi iqamah ${key.toUpperCase()} harus 1 sampai 120 menit`,
                });
            }
            iqamah[key] = value;
        }
        // --------------------------------------
        // KOREKSI WAKTU SHOLAT
        // --------------------------------------
        const correctionInput = body.correction === undefined
            ? current?.correction ?? DEFAULT_CORRECTION
            : body.correction;
        if (!isRecord(correctionInput)) {
            return res.status(400).json({
                success: false,
                message: 'Format koreksi waktu tidak valid',
            });
        }
        const correction = { ...DEFAULT_CORRECTION };
        for (const key of Object.keys(DEFAULT_CORRECTION)) {
            const value = correctionInput[key] ??
                current?.correction?.[key] ??
                DEFAULT_CORRECTION[key];
            if (typeof value !== 'number' ||
                !Number.isInteger(value) ||
                value < -30 ||
                value > 30) {
                return res.status(400).json({
                    success: false,
                    message: `Koreksi ${key.toUpperCase()} harus berupa bilangan bulat antara -30 sampai +30 menit`,
                });
            }
            correction[key] = value;
        }
        // Madhab tetap Syafi'i
        const madhab = 'SHAFI';
        // --------------------------------------
        // SIMPAN PENGATURAN KE DATABASE
        // --------------------------------------
        db.run(`
        UPDATE prayer_settings
        SET
          latitude = ?,
          longitude = ?,
          timezone = ?,
          fajr_angle = ?,
          isha_angle = ?,
          madhab = ?,
          iqamah_json = ?,
          correction_json = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE tenant_id = ?
      `, [
            latitude,
            longitude,
            timezone,
            fajrAngle,
            ishaAngle,
            madhab,
            JSON.stringify(iqamah),
            JSON.stringify(correction),
            tenantId,
        ]);
        // --------------------------------------
        // HAPUS CACHE JADWAL LAMA
        // --------------------------------------
        db.run('DELETE FROM prayer_schedule_cache WHERE tenant_id = ?', [tenantId]);
        saveDatabase();
        return res.status(200).json({
            success: true,
            message: 'Pengaturan jadwal berhasil disimpan',
            data: getSettings(tenantId),
        });
    }
    catch (error) {
        console.error('Gagal menyimpan pengaturan jadwal:', error);
        return res.status(500).json({
            success: false,
            message: 'Gagal menyimpan pengaturan jadwal',
        });
    }
}
// ========================================
// GET JADWAL SHOLAT HASIL ADHAN JS
// ========================================
export function getPrayerSchedule(req, res) {
    try {
        const tenantId = getSingleRouteParam(req.params.tenantId);
        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: 'Tenant ID tidak valid',
            });
        }
        const tenant = getTenant(tenantId);
        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: 'Masjid tidak ditemukan',
            });
        }
        if (tenant.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Masjid sedang tidak aktif',
            });
        }
        const settings = getSettings(tenantId);
        if (settings?.latitude === null ||
            settings?.latitude === undefined ||
            settings?.longitude === null ||
            settings?.longitude === undefined) {
            return res.status(409).json({
                success: false,
                message: 'Koordinat masjid belum diatur melalui Dashboard Admin',
            });
        }
        // --------------------------------------
        // TANGGAL JADWAL
        // --------------------------------------
        const requestedDate = getSingleRouteParam(req.query.date);
        const prayerDate = requestedDate || getDateInTimezone(settings.timezone);
        if (!isValidDate(prayerDate)) {
            return res.status(400).json({
                success: false,
                message: 'Format tanggal harus YYYY-MM-DD',
            });
        }
        const forceRefresh = getSingleRouteParam(req.query.refresh) === 'true';
        // --------------------------------------
        // CEK CACHE JADWAL
        // --------------------------------------
        if (!forceRefresh) {
            const cached = readOne(`
          SELECT schedule_json
          FROM prayer_schedule_cache
          WHERE tenant_id = ? AND prayer_date = ?
          LIMIT 1
        `, [tenantId, prayerDate]);
            if (cached?.schedule_json) {
                return res.status(200).json({
                    success: true,
                    source: 'cache',
                    data: JSON.parse(String(cached.schedule_json)),
                });
            }
        }
        // --------------------------------------
        // HITUNG JADWAL DENGAN ADHAN JS
        // --------------------------------------
        const schedule = calculatePrayerSchedule({
            latitude: settings.latitude,
            longitude: settings.longitude,
            date: prayerDate,
            timezone: settings.timezone,
            fajrAngle: settings.fajrAngle,
            ishaAngle: settings.ishaAngle,
            iqamah: settings.iqamah,
            correction: settings.correction,
        });
        // --------------------------------------
        // SIMPAN HASIL PERHITUNGAN KE CACHE
        // --------------------------------------
        db.run(`
        INSERT OR REPLACE INTO prayer_schedule_cache (
          tenant_id,
          prayer_date,
          schedule_json,
          fetched_at
        ) VALUES (?, ?, ?, ?)
      `, [tenantId, prayerDate, JSON.stringify(schedule), new Date().toISOString()]);
        saveDatabase();
        return res.status(200).json({
            success: true,
            source: 'adhan-js',
            data: schedule,
        });
    }
    catch (error) {
        console.error('Gagal menghitung jadwal sholat:', error);
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : 'Gagal menghitung jadwal sholat',
        });
    }
}
