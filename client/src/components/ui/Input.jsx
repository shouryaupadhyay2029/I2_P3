import React from 'react';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
        </label>
      )}
      <input
        className={`form-input ${error ? 'form-input-error' : ''} ${className}`}
        {...props}
      />
      {error && (
        <p className="form-error-msg">{error}</p>
      )}
    </div>
  );
}




