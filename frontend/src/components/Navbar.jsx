import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Columns, Table2, Globe, LogOut, Radio, User } from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab, socketConnected }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'board', label: 'Kanban Board', icon: Columns },
    { id: 'table', label: 'Lead Database', icon: Table2 },
    { id: 'simulator', label: 'Website Simulator', icon: Globe, highlight: true },
  ];

  return (
    <header className="glass-card" style={{ padding: '16px 24px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          background: 'var(--primary-gradient)',
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(124, 58, 237, 0.4)'
        }}>
          <Radio style={{ color: 'white', width: '20px', height: '20px' }} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-family-display)', fontWeight: 700, background: 'linear-gradient(90deg, #fff 0%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AuraCRM
          </h2>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
            Mini Lead Manager
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="btn"
              style={{
                background: isActive 
                  ? (item.highlight ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'var(--primary-gradient)') 
                  : 'transparent',
                color: isActive ? 'white' : 'var(--text-secondary)',
                border: item.highlight && !isActive ? '1px dashed rgba(59, 130, 246, 0.4)' : '1px solid transparent',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '0.9rem',
                boxShadow: isActive ? 'var(--card-shadow)' : 'none',
              }}
            >
              <Icon style={{ width: '16px', height: '16px' }} />
              {item.label}
              {item.highlight && !isActive && (
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#3b82f6',
                  marginLeft: '2px',
                  boxShadow: '0 0 6px #3b82f6'
                }}></span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right Actions & Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Real-time Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
          <span style={{
            display: 'inline-block',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: socketConnected ? '#10b981' : '#ef4444',
            boxShadow: socketConnected ? '0 0 8px #10b981' : '0 0 8px #ef4444',
            transition: 'background-color 0.3s ease'
          }}></span>
          <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
            {socketConnected ? 'Realtime Connected' : 'Offline / Polling'}
          </span>
        </div>

        {/* User Profile Info */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Administrator</span>
            </div>
            
            <button 
              onClick={logout}
              className="btn btn-secondary btn-icon" 
              title="Sign Out"
              style={{ width: '36px', height: '36px', minWidth: '36px' }}
            >
              <LogOut style={{ width: '16px', height: '16px', color: 'var(--color-danger)' }} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
