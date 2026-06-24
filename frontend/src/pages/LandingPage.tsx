import React from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import KeyFacts from '../components/KeyFacts';
import AboutSection from '../components/AboutSection';
import MissionSection from '../components/MissionSection';
import Footer from '../components/Footer';

const LandingPage: React.FC = () => {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      <Navbar />
      <main>
        <HeroSection />
        <KeyFacts />
        <AboutSection />
        <MissionSection />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
