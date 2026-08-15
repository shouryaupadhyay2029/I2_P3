import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, CheckSquare, Briefcase } from 'lucide-react';
import FloatingStat from './FloatingStat';

export default function ProductPreview() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 8. 3D Parallax Rotation
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCoords({ x, y });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  const rotateX = isHovered ? -coords.y * 3 : 0; // ±1.5deg max
  const rotateY = isHovered ? coords.x * 4 : 0; // ±2deg max
  const translateZ = isHovered ? 12 : 0;

  const frameStyle = {
    transform: isHovered
      ? `perspective(1000px) rotateX(${1 + rotateX}deg) rotateY(${rotateY}deg) translate3d(0, 0, ${translateZ}px)`
      : undefined,
    transition: isHovered ? 'none' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return (
    <div className="landing-preview-container">
      {/* Floating Cards */}
      <FloatingStat 
        icon={Users} 
        value="24+ Members" 
        label="Collaborating in real time" 
        className="floating-card-1"
        delay={0.8}
      />
      <FloatingStat 
        icon={CheckSquare} 
        value="98% Done" 
        label="Tasks completed this sprint" 
        className="floating-card-2"
        delay={1.0}
      />
      <FloatingStat 
        icon={Briefcase} 
        value="3 Active" 
        label="Projects currently on track" 
        className="floating-card-3"
        delay={1.2}
      />

      {/* Main product mockup layout frame */}
      <motion.div 
        className="landing-preview-frame"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={frameStyle}
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="landing-preview-mockup">
          {/* Mockup Sidebar */}
          <div className="mockup-sidebar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <div style={{ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: 'var(--landing-text)' }} />
              <div className="mockup-line mockup-line-sm" style={{ height: '6px' }} />
            </div>
            
            <div className="mockup-nav">
              <div className="mockup-nav-item" />
              <div className="mockup-nav-item" />
              <div className="mockup-nav-item" />
              <div className="mockup-nav-item" />
            </div>
          </div>

          {/* Mockup Main Panel */}
          <div className="mockup-main">
            <div className="mockup-header">
              <div className="mockup-search" />
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--landing-surface-soft)' }} />
            </div>

            <div className="mockup-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="mockup-metrics">
                  <div className="mockup-metric">
                    <div className="mockup-line mockup-line-sm" style={{ marginBottom: '8px' }} />
                    <div className="mockup-line mockup-line-md" />
                  </div>
                  <div className="mockup-metric">
                    <div className="mockup-line mockup-line-sm" style={{ marginBottom: '8px' }} />
                    <div className="mockup-line mockup-line-md" />
                  </div>
                  <div className="mockup-metric">
                    <div className="mockup-line mockup-line-sm" style={{ marginBottom: '8px' }} />
                    <div className="mockup-line mockup-line-md" />
                  </div>
                </div>

                <div className="mockup-card" style={{ flex: 1 }}>
                  <div className="mockup-line mockup-line-md" style={{ marginBottom: '12px', height: '10px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="mockup-line mockup-line-lg" />
                      <div className="mockup-line mockup-line-sm" style={{ width: '30px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="mockup-line mockup-line-md" />
                      <div className="mockup-line mockup-line-sm" style={{ width: '30px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="mockup-line mockup-line-lg" />
                      <div className="mockup-line mockup-line-sm" style={{ width: '30px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div className="mockup-line mockup-line-md" />
                      <div className="mockup-line mockup-line-sm" style={{ width: '30px' }} />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="mockup-card" style={{ flex: 1 }}>
                  <div className="mockup-line mockup-line-sm" style={{ marginBottom: '12px', height: '10px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--landing-surface-soft)' }} />
                      <div className="mockup-line mockup-line-md" style={{ marginTop: '6px' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--landing-surface-soft)' }} />
                      <div className="mockup-line mockup-line-lg" style={{ marginTop: '6px' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--landing-surface-soft)' }} />
                      <div className="mockup-line mockup-line-md" style={{ marginTop: '6px' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
