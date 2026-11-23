
import { Router } from 'express';

import {
  getPrayerSettings,
  updatePrayerSettings,
  getPrayerSchedule,
} from '../controllers/prayerController.js';

const router = Router();

// Membaca pengaturan jadwal per tenant
router.get('/:tenantId/settings', getPrayerSettings);

// Menyimpan koordinat dan pengaturan iqamah
router.put('/:tenantId/settings', updatePrayerSettings);

// Menghitung jadwal secara lokal dengan Adhan JS
router.get('/:tenantId/schedule', getPrayerSchedule);

export default router;
