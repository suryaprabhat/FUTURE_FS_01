import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ShieldAlert, LogIn } from 'lucide-react';

const Login = () => {
  const { login, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }
    
    setLocalError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      // Errors are caught and set in AuthContext, but we capture locally too
      setLocalError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 120px)',
      padding: '20px'
    }}>
      <div 
        className="glass-card animate-fade-in" 
        style={{
          width: '420px',
          maxWidth: '100%',
          padding: '40px 30px',
          border: '1px solid rgba(124, 58, 237, 0.25)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5), 0 0 40px rgba(124, 58, 237, 0.1)'
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            background: 'var(--primary-gradient)',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px',
            boxShadow: '0 0 20px rgba(124, 58, 237, 0.5)'
          }}>
            <Lock style={{ color: 'white', width: '22px', height: '22px' }} />
          </div>
          <h2 style={{ fontSize: '1.75rem', color: 'white', fontWeight: 700, fontFamily: 'var(--font-family-display)' }}>
            AuraCRM Portal
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
            Authorized Administrator Access Only
          </p>
        </div>

        {/* Credentials Helper Box */}
        <div style={{
          background: 'rgba(37, 99, 235, 0.08)',
          border: '1px dashed rgba(37, 99, 235, 0.3)',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '24px',
          fontSize: '0.8rem',
          lineHeight: '1.4'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#93c5fd', fontWeight: 600, marginBottom: '4px' }}>
            <ShieldAlert style={{ width: '14px', height: '14px' }} />
            <span>Developer Sandbox Seed Accounts</span>
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>
            Username: <strong style={{ color: 'white' }}>admin@minicrm.com</strong><br />
            Password: <strong style={{ color: 'white' }}>admin123</strong>
          </div>
        </div>

        {/* Errors Display */}
        {(localError || error) && (
          <div style={{
            background: 'var(--color-danger-bg)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#fca5a5',
            padding: '12px 14px',
            borderRadius: '8px',
            fontSize: '0.85rem',
            marginBottom: '20px',
            lineHeight: '1.4'
          }}>
            {localError || error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@minicrm.com"
                required
                className="form-input"
                style={{ width: '100%', paddingLeft: '38px' }}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="form-input"
                style={{ width: '100%', paddingLeft: '38px' }}
                disabled={loading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', height: '44px', fontWeight: 600, fontSize: '0.95rem', marginTop: '6px' }}
            disabled={loading}
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <LogIn style={{ width: '18px', height: '18px' }} /> Enter Dashboard
              </span>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};

export default Login;
