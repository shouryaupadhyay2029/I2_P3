import React from 'react';

export default function Avatar({ name = '', src = '', size = 'md', className = '' }) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className={`avatar avatar-${size} ${className}`} title={name}>
      {src ? (
        <img src={src} alt={name} />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

