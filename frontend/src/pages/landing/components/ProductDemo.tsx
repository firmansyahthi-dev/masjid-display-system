function ProductDemo() {
  return (
    <section className="product-demo-section" id="demo">
      <div className="product-demo-container">
        <div className="product-demo-heading">
          <span className="section-label">LIHAT PRODUK KAMI</span>

          <h2>
            Bukan Sekadar Tampilan,
            <span> Ini Display Masjid Anda.</span>
          </h2>

          <p>
            Lihat langsung bagaimana Mawaqit TV menampilkan informasi jadwal
            sholat dan berbagai informasi masjid melalui layar digital.
          </p>
        </div>

        <div className="product-demo-frame">
          <div className="demo-window-header">
            <div className="demo-window-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <span className="demo-window-title">MAWAQIT TV — LIVE PREVIEW</span>

            <span className="demo-window-status">LIVE DEMO</span>
          </div>

          <div className="product-demo-screen">
            <iframe
              src="/display"
              title="Demo Display Mawaqit TV"
              loading="lazy"
              allow="autoplay"
            />
          </div>
        </div>

        <div className="product-demo-actions">
          <p>Tampilan demo menggunakan aplikasi Mawaqit TV.</p>

          <a
            href="/display"
            target="_blank"
            rel="noopener noreferrer"
            className="demo-fullscreen-button"
          >
            Buka Demo Layar Penuh ↗
          </a>
        </div>
      </div>
    </section>
  );
}

export default ProductDemo;
