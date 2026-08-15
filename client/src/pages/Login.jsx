import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (email.trim() === '' || password.trim() === '') {
      setValidationError('Please enter both email and password.');
      return;
    }

    if (!email.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    // Call Context login trigger
    login(email, password).then((res) => {
      if (res.success) {
        navigate('/dashboard');
      } else {
        setValidationError(res.message || 'Invalid email or password.');
      }
    });
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className="auth-page">
      {/* Visual background grain & glows */}
      <div className="grain-overlay" />
      <div className="landing-grid-bg" style={{ opacity: 0.3 }} />
      <div className="landing-radial-glow" style={{ top: '0', height: '400px' }} />

      <motion.div 
        className="auth-container"
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo">TC</div>
          <h1 className="auth-title">Sign in to your workspace</h1>
          <p className="auth-desc">Continue where you left off.</p>
        </div>

        {/* Validation Error Alert */}
        {validationError && (
          <div style={{ padding: '10px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.12)', color: '#DC2626', fontSize: '12px', fontWeight: 600 }}>
            {validationError}
          </div>
        )}

        {/* Form fields */}
        <form onSubmit={handleSubmit} className="auth-form">
          <Input
            type="email"
            label="Email Address"
            required
            placeholder="e.g. name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            type="password"
            label="Password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="auth-controls-row">
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="task-checkbox-input"
              />
              <span>Remember me</span>
            </label>
            <button type="button" className="auth-link" onClick={() => alert('Reset link simulated')}>
              Forgot password?
            </button>
          </div>

          <Button type="submit" style={{ marginTop: '8px' }}>
            Sign In
          </Button>
        </form>

        {/* Footer links */}
        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">
            Create Account
          </Link>
        </div>

        {/* Back to landing */}
        <button onClick={() => navigate('/')} className="auth-back-btn">
          <ArrowLeft size={14} /> Back to TaskCollab
        </button>

      </motion.div>
    </div>
  );
}
