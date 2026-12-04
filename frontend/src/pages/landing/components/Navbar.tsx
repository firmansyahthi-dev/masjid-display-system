import Logo from './Logo';

function Navbar() {
  return (
    <header className="landing-navbar">
      <div className="navbar-container">
        <a href="/" className="navbar-brand">
          <Logo showTagline={false} />
        </a>

        <nav className="navbar-links">
          <a href="#beranda">Beranda</a>
          <a href="#fitur">Fitur</a>
          <a href="#demo">Demo</a>
          <a href="#harga">Harga</a>
        </nav>

        <a href="/display" className="navbar-cta">
          Lihat Demo
        </a>
      </div>
    </header>
  );
}

export default Navbar;
