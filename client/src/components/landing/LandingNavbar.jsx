import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function LandingNavbar() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={`landing-nav-container ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="landing-nav">
        {/* Brand Wordmark */}
        <div className="landing-nav-logo" onClick={() => navigate('/')}>
          <div className="landing-nav-logo-icon">TC</div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
            <span className="landing-nav-logo-text">TaskCollab</span>
            <span className="landing-nav-logo-sub">WORKSPACE FOR TEAMS</span>
          </div>
        </div>

        {/* Center Navigation Links */}
        <ul className="landing-nav-links">
          <li><a href="#features" className="landing-nav-link">Features</a></li>
          <li><a href="#how-it-works" className="landing-nav-link">How it Works</a></li>
          <li><a href="/projects" className="landing-nav-link">Projects</a></li>
          <li><a href="/team" className="landing-nav-link">Teams</a></li>
          <li><a href="#pricing" className="landing-nav-link">Pricing</a></li>
        </ul>

        {/* Right buttons */}
        <div className="landing-nav-actions">
          <button onClick={() => navigate('/login')} className="landing-nav-login-btn">
            Log in
          </button>
          <button onClick={() => navigate('/register')} className="landing-nav-cta-btn">
            <span>Get Started Free</span>
            <ArrowRight size={14} className="cta-arrow" />
          </button>
        </div>
      </nav>
    </div>
  );
}
