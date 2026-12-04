import './landing.css';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import ProductDemo from './components/ProductDemo';
import Pricing from './components/Pricing';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

function LandingPage() {
  return (
    <main className="landing-page">
      <Navbar />
      <Hero />
      <Features />
      <ProductDemo />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  );
}

export default LandingPage;
