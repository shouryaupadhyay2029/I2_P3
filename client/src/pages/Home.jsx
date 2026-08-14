import React from 'react';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';
import ProductPreview from '../components/landing/ProductPreview';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorks from '../components/landing/HowItWorks';
import FinalCTA from '../components/landing/FinalCTA';
import LandingFooter from '../components/landing/LandingFooter';

export default function Home() {
  return (
    <div className="landing-page">
      {/* Tactical Grain Overlay */}
      <div className="grain-overlay" />

      {/* Decorative Grid Lines */}
      <div className="landing-grid-bg" />
      <div className="landing-radial-glow" />

      {/* Navigation */}
      <LandingNavbar />

      {/* Hero Section */}
      <HeroSection />

      {/* Interactive Mockup Preview */}
      <ProductPreview />

      {/* Value Proposition Features */}
      <FeaturesSection />

      {/* Steps Section */}
      <HowItWorks />

      {/* Signup CTA Banner */}
      <FinalCTA />

      {/* Standard Footer */}
      <LandingFooter />
    </div>
  );
}
