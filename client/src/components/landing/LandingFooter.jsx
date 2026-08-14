import React from 'react';

export default function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-footer-container">
        <div className="landing-footer-brand">
          <div className="landing-footer-logo">
            <div className="landing-footer-logo-icon">TC</div>
            <span>TaskCollab</span>
          </div>
          <p className="landing-footer-tagline">
            Work together. Ship better.
          </p>
        </div>

        <div className="landing-footer-col">
          <h4 className="landing-footer-title">Product</h4>
          <ul className="landing-footer-links">
            <li><a href="#features" className="landing-footer-link">Features</a></li>
            <li><a href="/projects" className="landing-footer-link">Projects</a></li>
            <li><a href="/tasks" className="landing-footer-link">Tasks</a></li>
            <li><a href="/team" className="landing-footer-link">Teams</a></li>
          </ul>
        </div>

        <div className="landing-footer-col">
          <h4 className="landing-footer-title">Company</h4>
          <ul className="landing-footer-links">
            <li><a href="#about" className="landing-footer-link">About</a></li>
            <li><a href="#contact" className="landing-footer-link">Contact</a></li>
            <li><a href="#changelog" className="landing-footer-link">Changelog</a></li>
          </ul>
        </div>

        <div className="landing-footer-col">
          <h4 className="landing-footer-title">Resources</h4>
          <ul className="landing-footer-links">
            <li><a href="#documentation" className="landing-footer-link">Documentation</a></li>
            <li><a href="#help" className="landing-footer-link">Help Center</a></li>
            <li><a href="#privacy" className="landing-footer-link">Privacy</a></li>
            <li><a href="#terms" className="landing-footer-link">Terms</a></li>
          </ul>
        </div>
      </div>

      <div className="landing-footer-bottom">
        <span>&copy; {new Date().getFullYear()} TaskCollab. All rights reserved.</span>
      </div>
    </footer>
  );
}
