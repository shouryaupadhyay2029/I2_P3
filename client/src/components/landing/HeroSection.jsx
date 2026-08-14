import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../ui/Button';

export default function HeroSection() {
  const navigate = useNavigate();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const itemTransition = {
    duration: 0.35,
    ease: [0.16, 1, 0.3, 1]
  };

  return (
    <section className="landing-hero">
      {/* 1. Eyebrow */}
      <motion.div 
        className="landing-hero-eyebrow"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...itemTransition, delay: 0.1 }}
      >
        Built for teams that build
      </motion.div>
      
      {/* 2. Headline */}
      <motion.h1 
        className="landing-hero-headline"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...itemTransition, delay: 0.2 }}
      >
        Organize work.<br />Ship more. <span>Together.</span>
      </motion.h1>
      
      {/* 3. Paragraph */}
      <motion.p 
        className="landing-hero-desc"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...itemTransition, delay: 0.3 }}
      >
        TaskCollab gives teams one place to plan projects, manage tasks, collaborate in real time, and keep work moving.
      </motion.p>
      
      {/* 4. CTA Buttons */}
      <motion.div 
        className="landing-hero-ctas"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...itemTransition, delay: 0.4 }}
      >
        <Button onClick={() => navigate('/dashboard')} size="lg">
          Go to Dashboard &rarr;
        </Button>
        <Button onClick={() => navigate('/register')} variant="secondary" size="lg">
          Watch Demo
        </Button>
      </motion.div>

      {/* 5. Trust / Value Row */}
      <motion.div 
        className="landing-hero-trust"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...itemTransition, delay: 0.5 }}
      >
        <span className="landing-hero-trust-item">Real-time Collaboration</span>
        <span className="landing-hero-trust-item">Project Visibility</span>
        <span className="landing-hero-trust-item">Team Workflows</span>
      </motion.div>
    </section>
  );
}
