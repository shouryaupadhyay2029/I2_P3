import React from 'react';
import { motion } from 'framer-motion';

export default function FloatingStat({ icon: Icon, value, label, className = '', delay = 0 }) {
  return (
    <motion.div
      className={`floating-card ${className}`}
      initial={{ opacity: 0, scale: 0.9, y: 15 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: [0, -6, 0],
      }}
      transition={{
        scale: { duration: 0.3, delay },
        opacity: { duration: 0.3, delay },
        y: {
          repeat: Infinity,
          repeatType: 'reverse',
          duration: 3,
          ease: 'easeInOut',
          delay: delay + 0.5
        }
      }}
    >
      <div className="floating-card-icon">
        <Icon size={16} />
      </div>
      <div className="floating-card-details">
        <span className="floating-card-num">{value}</span>
        <span className="floating-card-label">{label}</span>
      </div>
    </motion.div>
  );
}
