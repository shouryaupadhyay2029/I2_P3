import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../ui/Button';

export default function FinalCTA() {
  const navigate = useNavigate();

  return (
    <section className="landing-section" style={{ paddingBottom: '120px' }}>
      <motion.div 
        className="landing-cta-box"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2 className="landing-cta-title">
          Your team's work deserves a better workspace.
        </h2>
        <p className="landing-cta-desc">
          Bring projects, tasks, and collaboration together in one focused, beautiful workspace built for speed.
        </p>
        <div className="landing-cta-actions">
          <Button onClick={() => navigate('/register')} size="lg">
            Get Started Free
          </Button>
          <Button onClick={() => navigate('/dashboard')} variant="secondary" size="lg">
            Explore Dashboard
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
