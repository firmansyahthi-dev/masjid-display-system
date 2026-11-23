import { useEffect, useState, type FormEvent } from 'react';
import PrayerSettingsPanel from './components/PrayerSettingsPanel';

import type { DisplayConfig } from '../../types/display';
import {
  getDisplayConfig,
  updateDisplayConfig,
} from '../../services/displayService';

import './admin.css';

const TENANT_ID = 'demo-masjid';

type AdminMenu =
  | 'dashboard'
  | 'profile'
  | 'prayer'
  | 'iqamah'
  | 'display'
  | 'audio';

const menuItems: {
  id: AdminMenu;
  label: string;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: '⌂',
    title: 'Dashboard',
    subtitle: 'Ringkasan informasi masjid',
    description: 'Ringkasan kondisi dan konfigurasi Display Masjid.',
  },
  {
    id: 'profile',
    label: 'Profil Masjid',
    icon: '▣',
    title: 'Profil Masjid',
    subtitle: 'Informasi identitas masjid',
    description: 'Pengelolaan nama, alamat, dan logo masjid.',
  },
  {
    id: 'prayer',
    label: 'Jadwal Sholat',
    icon: '◷',
    title: 'Jadwal Sholat',
    subtitle: 'Pengaturan waktu sholat',
    description:
      'Pengaturan jadwal Subuh, Syuruq, Dzuhur, Ashar, Maghrib, dan Isya.',
  },
  {
    id: 'iqamah',
    label: 'Pengaturan Iqamah',
    icon: '◴',
    title: 'Pengaturan Iqamah',
    subtitle: 'Pengaturan waktu tunggu iqamah',
    description: 'Pengaturan durasi jeda antara adzan dan iqamah.',
  },
  {
    id: 'display',
    label: 'Tampilan Display',
    icon: '▤',
    title: 'Tampilan Display',
    subtitle: 'Pengaturan tampilan layar TV',
    description: 'Pengaturan background, tema warna, dan running text.',
  },
  {
    id: 'audio',
    label: 'Pengaturan Audio',
    icon: '♫',
    title: 'Pengaturan Audio',
    subtitle: 'Pengaturan suara Display Masjid',
    description: 'Pengaturan suara adzan, iqamah, dan volume.',
  },
];

export default function AdminDashboard() {
  const [config, setConfig] = useState<DisplayConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeMenu, setActiveMenu] = useState<AdminMenu>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileLogoUrl, setProfileLogoUrl] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadConfig() {
      try {
        setLoading(true);
        setError('');

        const data = await getDisplayConfig(TENANT_ID);

        if (isMounted) {
          setConfig(data);

          setProfileName(data.mosqueName);
          setProfileAddress(data.mosqueAddress ?? '');
          setProfileLogoUrl(data.logoUrl ?? '');
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal mengambil konfigurasi masjid'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadConfig();

    return () => {
      isMounted = false;
    };
  }, []);

  const currentMenu =
    menuItems.find((item) => item.id === activeMenu) ?? menuItems[0];

  function handleMenuSelect(menu: AdminMenu) {
    setActiveMenu(menu);
    setSidebarOpen(false);
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const mosqueName = profileName.trim();
    const mosqueAddress = profileAddress.trim();
    const logoUrl = profileLogoUrl.trim();

    setProfileMessage('');
    setProfileError('');

    if (!mosqueName) {
      setProfileError('Nama masjid wajib diisi.');
      return;
    }

    try {
      setSavingProfile(true);

      const updatedConfig = await updateDisplayConfig(TENANT_ID, {
        mosqueName,
        mosqueAddress,
        logoUrl: logoUrl || null,
      });

      setConfig(updatedConfig);

      setProfileName(updatedConfig.mosqueName);
      setProfileAddress(updatedConfig.mosqueAddress ?? '');
      setProfileLogoUrl(updatedConfig.logoUrl ?? '');

      setProfileMessage('Profil masjid berhasil disimpan.');
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Gagal menyimpan profil masjid.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  if (loading) {
    return <div className="admin-loading">Memuat Dashboard Admin...</div>;
  }

  if (error || !config) {
    return (
      <div className="admin-error">
        <h2>Gagal Memuat Dashboard</h2>
        <p>{error || 'Konfigurasi masjid tidak tersedia.'}</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Overlay untuk sidebar mobile */}
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-logo">M</div>

          <div className="admin-brand-text">
            <strong>MASJID DISPLAY</strong>
            <span>Admin Panel</span>
          </div>

          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Tutup menu"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="admin-nav-label">MENU UTAMA</div>

        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`admin-nav-item ${
                activeMenu === item.id ? 'active' : ''
              }`}
              aria-current={activeMenu === item.id ? 'page' : undefined}
              onClick={() => handleMenuSelect(item.id)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <span>MASJID TERDAFTAR</span>
          <strong>{config.mosqueName}</strong>
          <small>Tenant: {config.tenantId}</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              aria-label="Buka menu navigasi"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>

            <div>
              <h1>{currentMenu.title}</h1>
              <p>{currentMenu.subtitle}</p>
            </div>
          </div>

          <div className="admin-user">
            <div className="admin-user-avatar">A</div>
            <div className="admin-user-info">
              <strong>Administrator</strong>
              <span>Admin Masjid</span>
            </div>
          </div>
        </header>

        <div className="admin-page-content">
          {/* HALAMAN DASHBOARD */}
          {activeMenu === 'dashboard' && (
            <>
              <section className="admin-mosque-info">
                <div>
                  <span className="admin-section-eyebrow">
                    INFORMASI MASJID
                  </span>

                  <h2>{config.mosqueName}</h2>
                  <p>{config.mosqueAddress}</p>

                  <span className="admin-status">
                    <span className="admin-status-dot" />
                    Masjid Aktif
                  </span>
                </div>
              </section>

              <section className="admin-summary">
                <div className="admin-card">
                  <span>Running Text</span>
                  <strong>{config.runningTexts.length}</strong>
                  <small>Pesan informasi</small>
                </div>

                <div className="admin-card">
                  <span>Audio Display</span>
                  <strong>{config.audio.enabled ? 'Aktif' : 'Nonaktif'}</strong>
                  <small>Volume {config.audio.volume}%</small>
                </div>

                <div className="admin-card">
                  <span>Tampilan Jam</span>
                  <strong>
                    {config.settings.showClock ? 'Aktif' : 'Nonaktif'}
                  </strong>
                  <small>Jam pada Display TV</small>
                </div>

                <div className="admin-card">
                  <span>Jadwal Sholat</span>
                  <strong>
                    {config.settings.showPrayerSchedule ? 'Aktif' : 'Nonaktif'}
                  </strong>
                  <small>Jadwal pada Display TV</small>
                </div>
              </section>

              <section className="admin-content">
                <div className="admin-panel">
                  <h3>Informasi Display</h3>

                  <div className="admin-info-row">
                    <span>Tanggal Masehi</span>
                    <strong>
                      {config.settings.showGregorianDate
                        ? 'Ditampilkan'
                        : 'Disembunyikan'}
                    </strong>
                  </div>

                  <div className="admin-info-row">
                    <span>Tanggal Hijriah</span>
                    <strong>
                      {config.settings.showHijriDate
                        ? 'Ditampilkan'
                        : 'Disembunyikan'}
                    </strong>
                  </div>

                  <div className="admin-info-row">
                    <span>Countdown</span>
                    <strong>
                      {config.settings.showCountdown ? 'Aktif' : 'Nonaktif'}
                    </strong>
                  </div>

                  <div className="admin-info-row">
                    <span>Running Text</span>
                    <strong>
                      {config.settings.showRunningText ? 'Aktif' : 'Nonaktif'}
                    </strong>
                  </div>
                </div>

                <div className="admin-panel">
                  <h3>Running Text</h3>

                  {config.runningTexts.length > 0 ? (
                    config.runningTexts.map((message, index) => (
                      <div className="admin-running-text" key={index}>
                        <span>{index + 1}.</span>
                        <p>{message}</p>
                      </div>
                    ))
                  ) : (
                    <p className="admin-empty">Belum ada pesan running text.</p>
                  )}
                </div>
              </section>
            </>
          )}

          {/* HALAMAN PROFIL MASJID */}

          {activeMenu === 'profile' && (
            <section className="admin-panel admin-feature-panel">
              <div className="admin-profile-heading">
                <div>
                  <h3>Profil Masjid</h3>
                  <p>Kelola informasi identitas masjid Anda.</p>
                </div>

                <span className="admin-profile-tenant">{config.tenantId}</span>
              </div>

              <form className="admin-form" onSubmit={handleSaveProfile}>
                <div className="admin-form-group">
                  <label htmlFor="mosqueName">Nama Masjid</label>

                  <input
                    id="mosqueName"
                    type="text"
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    placeholder="Masukkan nama masjid"
                    maxLength={150}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="mosqueAddress">Alamat Masjid</label>

                  <textarea
                    id="mosqueAddress"
                    value={profileAddress}
                    onChange={(event) => setProfileAddress(event.target.value)}
                    placeholder="Masukkan alamat lengkap masjid"
                    rows={3}
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="logoUrl">URL / Path Logo Masjid</label>

                  <input
                    id="logoUrl"
                    type="text"
                    value={profileLogoUrl}
                    onChange={(event) => setProfileLogoUrl(event.target.value)}
                    placeholder="/images/logo-masjid.png"
                  />

                  <small>
                    Masukkan URL gambar atau path gambar yang tersedia di
                    aplikasi.
                  </small>
                </div>

                {profileMessage && (
                  <div className="admin-form-success" role="status">
                    {profileMessage}
                  </div>
                )}

                {profileError && (
                  <div className="admin-form-error" role="alert">
                    {profileError}
                  </div>
                )}

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="admin-save-button"
                    disabled={savingProfile}
                  >
                    {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* PENGATURAN JADWAL SHOLAT */}
          {activeMenu === 'prayer' && (
            <PrayerSettingsPanel tenantId={config.tenantId} />
          )}

          {/* HALAMAN MENU LAINNYA */}
          {!['dashboard', 'profile', 'prayer'].includes(activeMenu) && (
            <section className="admin-feature-panel">
              <div className="admin-feature-icon">{currentMenu.icon}</div>

              <h2>{currentMenu.title}</h2>
              <p>{currentMenu.description}</p>

              <span className="admin-feature-badge">
                Dalam Tahap Pengembangan
              </span>

              <p className="admin-feature-note">
                Halaman ini akan kita lengkapi dengan form pengaturan dan
                koneksi ke backend. Pengaturan belum tersedia pada tahap ini.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
