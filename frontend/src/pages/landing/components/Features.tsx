const features = [
  {
    icon: '◷',
    title: 'Jadwal Sholat Otomatis',
    description:
      'Menampilkan jadwal sholat berdasarkan lokasi masjid dengan sistem perhitungan yang dapat dikonfigurasi.',
  },
  {
    icon: '◉',
    title: 'Countdown Adzan',
    description:
      'Memberikan informasi hitung mundur menuju waktu sholat berikutnya secara real-time.',
  },
  {
    icon: '▤',
    title: 'Informasi Digital',
    description:
      'Tampilkan gambar, slide, dan teks pengumuman untuk menyampaikan informasi kepada jamaah.',
  },
  {
    icon: '⚙',
    title: 'Dashboard Admin',
    description:
      'Kelola konfigurasi display dan pengaturan jadwal sholat melalui satu dashboard.',
  },
  {
    icon: '◷',
    title: 'Koreksi Waktu Sholat',
    description:
      'Sesuaikan waktu sholat agar selaras dengan jadwal resmi yang digunakan masjid.',
  },
  {
    icon: '☾',
    title: 'Layar Khusus Ibadah',
    description:
      'Tampilan khusus untuk kondisi adzan, iqamah, sholat, dan syuruq.',
  },
];

function Features() {
  return (
    <section className="features-section" id="fitur">
      <div className="features-container">
        <div className="features-heading">
          <span className="section-label">FITUR UNGGULAN</span>

          <h2>
            Semua Kebutuhan Display Masjid
            <span> Dalam Satu Sistem</span>
          </h2>

          <p>
            Mawaqit TV dirancang untuk membantu pengurus masjid menyampaikan
            informasi secara lebih modern, teratur, dan mudah dikelola.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <div className="feature-card-line"></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;
