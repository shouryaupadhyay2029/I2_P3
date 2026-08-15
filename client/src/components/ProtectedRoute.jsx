import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div 
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: '#F7F6F2',
          gap: '12px'
        }}
      >
        <div 
          className="project-spinner" 
          style={{
            width: '28px',
            height: '28px',
            borderWidth: '3px',
            borderTopColor: 'var(--landing-text)',
            borderRightColor: 'rgba(0, 0, 0, 0.05)',
            borderBottomColor: 'rgba(0, 0, 0, 0.05)',
            borderLeftColor: 'rgba(0, 0, 0, 0.05)'
          }} 
        />
        <span 
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em'
          }}
        >
          Verifying Session…
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children ? children : <Outlet />;
}
