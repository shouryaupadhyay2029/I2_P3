import React from 'react';

export default function ProgressBar({ value = 0, className = '' }) {
  const percentage = Math.min(Math.max(value, 0), 100);

  return (
    <div className={`progress-container ${className}`}>
      <div className="progress-track">
        <div 
          className="progress-bar"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

