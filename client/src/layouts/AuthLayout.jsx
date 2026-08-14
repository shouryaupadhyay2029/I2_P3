import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="auth-layout-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            TC
          </div>
          <h2 className="auth-title">
            TaskCollab
          </h2>
          <p className="auth-subtitle">
            Professional task management workspace
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}

