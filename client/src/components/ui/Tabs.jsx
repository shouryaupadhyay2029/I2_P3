import React from 'react';

export default function Tabs({ tabs = [], activeTab, onChange, className = '' }) {
  return (
    <div className={`tabs-container ${className}`}>
      <nav className="tabs-nav" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`tab-button ${isActive ? 'active' : ''}`}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span className="tab-badge">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

