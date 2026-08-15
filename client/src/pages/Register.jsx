import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  // Password strength calculation
  const getPasswordStrength = () => {
    if (password === '') return { score: 0, label: 'None' };
    
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score += 2;
    
    if (score === 1) return { score: 1, label: 'Weak', class: 'weak' };
    if (score === 2) return { score: 2, label: 'Fair', class: 'fair' };
    if (score === 3) return { score: 3, label: 'Good', class: 'good' };
    if (score >= 4) return { score: 4, label: 'Strong', class: 'strong' };
    
    return { score: 1, label: 'Weak', class: 'weak' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (name.trim() === '' || email.trim() === '' || password === '') {
      setValidationError('Please fill in all required fields.');
      return;
    }

    if (!email.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    // Call Context register trigger
    register(name, email, password).then((res) => {
      if (res.success) {
        navigate('/dashboard');
      } else {
        setValidationError(res.message || 'Registration failed.');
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
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-desc">Start organizing your team's workspace.</p>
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
            label="Full Name"
            required
            placeholder="e.g. John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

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

          {/* Password strength visual bars */}
          {password && (
            <div className="password-strength-container">
              <div className="password-strength-bars">
                <div className={`password-strength-bar ${strength.score >= 1 ? strength.class : ''}`} />
                <div className={`password-strength-bar ${strength.score >= 2 ? strength.class : ''}`} />
                <div className={`password-strength-bar ${strength.score >= 3 ? strength.class : ''}`} />
                <div className={`password-strength-bar ${strength.score >= 4 ? strength.class : ''}`} />
              </div>
              <span className="password-strength-label">Password Strength: {strength.label}</span>
            </div>
          )}

          <Input
            type="password"
            label="Confirm Password"
            required
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button type="submit" style={{ marginTop: '8px' }}>
            Create Account
          </Button>
        </form>

        {/* Footer links */}
        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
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
