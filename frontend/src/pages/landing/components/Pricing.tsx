const packages = [
  {
    name: 'Software Only',
    price: '350.000',
    description: 'Solusi display masjid untuk perangkat yang sudah tersedia.',
    features: ['Software Mawaqit TV', 'Lisensi permanen'],
  },
  {
    name: 'Android Box / Stick',
    price: '1.500.000',
    description:
      'Paket praktis untuk mengubah TV menjadi display masjid digital.',
    features: [
      'Android Box / Stick',
      'Software Mawaqit TV',
      'Lisensi permanen',
    ],
  },
  {
    name: 'Paket TV 32 Inch',
    price: '3.000.000',
    description: 'Paket display masjid dengan layar TV 32 inch.',
    features: ['TV 32 Inch', 'Software Mawaqit TV', 'Lisensi permanen'],
  },
  {
    name: 'Paket TV 40 Inch',
    price: '5.000.000',
    description:
      'Pilihan layar lebih besar untuk tampilan informasi masjid yang optimal.',
    features: ['TV 40 Inch', 'Software Mawaqit TV', 'Lisensi permanen'],
    bestSeller: true,
  },
];

function Pricing() {
  return (
    <section className="pricing-section" id="harga">
      <div className="pricing-container">
        <div className="pricing-heading">
          <span className="section-label">PAKET & HARGA</span>
          <h2>Pilih Paket Mawaqit TV</h2>
          <p>
            Solusi display digital masjid dengan pilihan paket sesuai kebutuhan.
            Sekali bayar, lisensi berlaku permanen.
          </p>
        </div>

        <div className="pricing-grid">
          {packages.map((item) => (
            <article
              className={`pricing-card ${item.bestSeller ? 'best-seller' : ''}`}
              key={item.name}
            >
              {item.bestSeller && (
                <div className="best-seller-badge">BEST SELLER</div>
              )}

              <h3>{item.name}</h3>
              <p className="pricing-description">{item.description}</p>

              <div className="pricing-price">
                <span>Rp</span> {item.price}
              </div>
              <p className="pricing-period">Sekali bayar · Lisensi permanen</p>

              <div className="pricing-divider" />

              <ul>
                {item.features.map((feature) => (
                  <li key={feature}>
                    <span className="pricing-check">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <a href="#kontak" className="pricing-button">
                Pilih Paket
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Pricing;
