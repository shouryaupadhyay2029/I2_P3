import React from 'react';

export default function PageHeader({ title, description, actions, breadcrumbs }) {
  return (
    <div className="page-header">
      {/* Breadcrumbs at the very top */}
      {breadcrumbs && (
        <div className="page-header-top">
          <nav className="breadcrumbs-nav" aria-label="Breadcrumb">
            <ol className="breadcrumbs-list">
              {breadcrumbs.map((crumb, idx) => (
                <li key={idx} className="breadcrumb-item">
                  {idx > 0 && <span className="breadcrumb-separator">/</span>}
                  <span className={idx === breadcrumbs.length - 1 ? 'breadcrumb-active' : ''}>
                    {crumb}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      )}

      {/* Title & Description with Actions aligned horizontally with Title */}
      <div className="page-header-main">
        <div className="page-header-details">
          <h1 className="page-header-title">
            {title}
          </h1>
          {description && (
            <p className="page-header-desc">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="page-header-actions">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}



