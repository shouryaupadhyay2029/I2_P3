import React from 'react';
import { motion } from 'framer-motion';

export default function FeaturesSection() {
  const features = [
    {
      num: '01',
      title: 'PLAN',
      desc: 'Organize projects, deadlines and priorities in one focused, beautiful workspace.'
    },
    {
      num: '02',
      title: 'COLLABORATE',
      desc: 'Keep conversations, assignments, and updates connected directly to the work.'
    },
    {
      num: '03',
      title: 'TRACK',
      desc: 'See progress, ownership, and milestones at a glance with no extra overhead.'
    },
    {
      num: '04',
      title: 'DELIVER',
      desc: 'Turn planned work into completed outcomes with clear, accountable team ownership.'
    }
  ];

  return (
    <section className="landing-section" id="features">
      <div className="landing-section-header">
        <h2 className="landing-section-title">Everything your team needs to move faster</h2>
        <p className="landing-section-desc">
          Say goodbye to fragmented tools. TaskCollab combines tasks, folders, and communication in a unified product interface.
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature, idx) => (
          <motion.div 
            key={idx}
            className="feature-block"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: 'easeOut' }}
          >
            <span className="feature-num">{feature.num}</span>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-desc">{feature.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
