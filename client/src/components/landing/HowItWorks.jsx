import React from 'react';
import { motion } from 'framer-motion';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'CREATE',
      desc: 'Create a project and define its goals, scope, and key deliverables.'
    },
    {
      step: '02',
      title: 'COLLABORATE',
      desc: 'Assign tasks, comment on issues, and keep your entire team aligned.'
    },
    {
      step: '03',
      title: 'COMPLETE',
      desc: 'Track tasks, watch progress, and complete work on time, every time.'
    }
  ];

  return (
    <section className="landing-section" id="how-it-works">
      <div className="landing-section-header">
        <h2 className="landing-section-title">How it Works</h2>
        <p className="landing-section-desc">
          Get up and running in minutes. Our streamlined workspace keeps onboarding simple.
        </p>
      </div>

      <div className="steps-grid">
        {steps.map((step, idx) => (
          <motion.div 
            key={idx}
            className="step-block"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: idx * 0.1, ease: 'easeOut' }}
          >
            <div className="step-header">
              <span>{step.step}</span>
              <div className="step-header-bar" />
            </div>
            <h3 className="step-title">{step.title}</h3>
            <p className="step-desc">{step.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
