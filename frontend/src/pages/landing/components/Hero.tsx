function Hero() {
  return (
    <section className="hero-section" id="beranda">
      <div className="hero-container">
        <div className="hero-content">
          <span className="hero-label">
            DIGITAL DISPLAY SOLUTION FOR MOSQUES
          </span>

          <h1>
            Informasi Masjid,
            <span> Kini Lebih Modern.</span>
          </h1>

          <p>
            Mawaqit TV membantu masjid menampilkan jadwal sholat, informasi
            kegiatan, pengumuman, dan berbagai konten islami melalui layar
            digital secara profesional.
          </p>

          <div className="hero-actions">
            <a href="#harga" className="hero-button primary">
              Lihat Paket Produk
            </a>

            <a href="/display" className="hero-button secondary">
              Lihat Demo Display
            </a>
          </div>

          <div className="hero-note">
            <span className="hero-note-dot"></span>
            Solusi display digital untuk kebutuhan masjid
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow"></div>

          <div className="hero-screen">
            <div className="screen-header">
              <div className="screen-brand">
                <span className="screen-logo">M</span>
                <span>MAWAQIT TV</span>
              </div>
              <span className="screen-live">DIGITAL DISPLAY</span>
            </div>

            <div className="screen-content">
              <span className="screen-caption">TAMPILAN INFORMASI MASJID</span>

              <h2>Jadwal Sholat</h2>

              <div className="screen-prayers">
                {['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].map(
                  (prayer) => (
                    <div className="screen-prayer" key={prayer}>
                      <span>{prayer}</span>
                      <strong>--:--</strong>
                    </div>
                  )
                )}
              </div>

              <div className="screen-footer">
                Informasi dan pengumuman masjid
              </div>
            </div>
          </div>

          <div className="hero-visual-caption">
            Ilustrasi tampilan Mawaqit TV
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
