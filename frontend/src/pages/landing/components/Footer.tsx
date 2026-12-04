import Logo from './Logo';

function Footer() {
  return (
    <footer className="landing-footer" id="kontak">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo />
            <p>
              Solusi display digital modern untuk masjid. Menampilkan jadwal
              sholat, informasi ibadah, dan berbagai informasi masjid dalam satu
              layar.
            </p>
          </div>

          <div className="footer-links">
            <h3>Navigasi</h3>
            <a href="/">Beranda</a>
            <a href="#fitur">Fitur</a>
            <a href="#demo">Demo Display</a>
            <a href="#harga">Paket & Harga</a>
            <a href="#faq">FAQ</a>
          </div>

          <div className="footer-links">
            <h3>Paket</h3>
            <a href="#harga">Software Only</a>
            <a href="#harga">Android Box / Stick</a>
            <a href="#harga">Paket TV 32 Inch</a>
            <a href="#harga">Paket TV 40 Inch</a>
          </div>

          <div className="footer-contact">
            <h3>Hubungi Kami</h3>
            <p>
              Tertarik menggunakan Mawaqit TV untuk masjid Anda? Hubungi kami
              melalui WhatsApp untuk informasi dan pemesanan.
            </p>

            <a
              className="footer-contact-button"
              href="https://wa.me/6285779208695?text=Assalamualaikum%2C%20saya%20tertarik%20dengan%20Mawaqit%20TV.%20Mohon%20informasi%20paket%20dan%20pemesanan."
              target="_blank"
              rel="noopener noreferrer"
            >
              Hubungi via WhatsApp
            </a>

            {/* <p className="footer-whatsapp-number">+62 857-7920-8695</p> */}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Mawaqit TV. All rights reserved.</p>
          <p>SMART DIGITAL DISPLAY</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
