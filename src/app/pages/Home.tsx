import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Stats from '../components/Stats';
import Services from '../components/Services';
import Industries from '../components/Industries';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <div className="font-sans antialiased text-slate-900 bg-white selection:bg-blue-200 selection:text-blue-900">
      <Navbar />
      <Hero />
      <Stats />
      <Services />
      <Industries />
      <FAQ />
      <Footer />
    </div>
  );
};

export default Home;
