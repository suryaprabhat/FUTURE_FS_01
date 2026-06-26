import React from 'react';
import { Users, UserPlus, PhoneCall, CheckCircle, TrendingUp, DollarSign, ArrowRight, Zap, Sparkles } from 'lucide-react';

const Dashboard = ({ leads, setActiveTab, setSelectedLeadId }) => {
  // Stat calculations
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === 'New').length;
  const contactedLeads = leads.filter(l => l.status === 'Contacted').length;
  const convertedLeads = leads.filter(l => l.status === 'Converted').length;
  
  const conversionRate = totalLeads > 0 
    ? Math.round((convertedLeads / totalLeads) * 100) 
    : 0;
    
  const totalPipeline = leads.reduce((acc, lead) => acc + (lead.value || 0), 0);
  const wonRevenue = leads
    .filter(l => l.status === 'Converted')
    .reduce((acc, lead) => acc + (lead.value || 0), 0);

  // Source breakdown calculations
  const sourceCounts = leads.reduce((acc, lead) => {
    const src = lead.source || 'Website Form';
    acc[src] = (acc[src] || 0) + 1;
    return acc;
  }, {});

  const sources = Object.keys(sourceCounts).map(source => ({
    name: source,
    count: sourceCounts[source],
    percentage: totalLeads > 0 ? Math.round((sourceCounts[source] / totalLeads) * 100) : 0
  })).sort((a, b) => b.count - a.count);

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Recent Leads (Limit to 5)
  const recentLeads = [...leads].slice(0, 5);

  const stats = [
    {
      title: 'Total Leads',
      value: totalLeads,
      icon: Users,
      color: '#7c3aed',
      bgGlow: 'radial-gradient(circle at top right, rgba(124, 58, 237, 0.15), transparent 60%)',
      subText: `${newLeads} new leads waiting`
    },
    {
      title: 'Contacted',
      value: contactedLeads,
      icon: PhoneCall,
      color: '#f59e0b',
      bgGlow: 'radial-gradient(circle at top right, rgba(245, 158, 11, 0.15), transparent 60%)',
      subText: `${Math.round(totalLeads > 0 ? (contactedLeads / totalLeads) * 100 : 0)}% of pipeline`
    },
    {
      title: 'Converted',
      value: convertedLeads,
      icon: CheckCircle,
      color: '#10b981',
      bgGlow: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.15), transparent 60%)',
      subText: 'Leads successfully won'
    },
    {
      title: 'Conversion Rate',
      value: `${conversionRate}%`,
      icon: TrendingUp,
      color: '#3b82f6',
      bgGlow: 'radial-gradient(circle at top right, rgba(59, 130, 246, 0.15), transparent 60%)',
      subText: 'Average conversion speed: 4d'
    },
    {
      title: 'Total Pipeline',
      value: formatCurrency(totalPipeline),
      icon: DollarSign,
      color: '#a78bfa',
      bgGlow: 'radial-gradient(circle at top right, rgba(167, 139, 250, 0.12), transparent 60%)',
      subText: `Won: ${formatCurrency(wonRevenue)}`
    }
  ];

  const handleLeadClick = (leadId) => {
    setSelectedLeadId(leadId);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Welcome Banner */}
      <div className="glass-card" style={{ 
        position: 'relative', 
        overflow: 'hidden', 
        padding: '30px', 
        background: 'linear-gradient(135deg, rgba(26, 21, 58, 0.7) 0%, rgba(10, 11, 16, 0.7) 100%)', 
        border: '1px solid rgba(124, 58, 237, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div style={{ zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a78bfa', marginBottom: '8px' }}>
            <Sparkles style={{ width: '16px', height: '16px' }} />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>CRM Dashboard</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-family-display)', fontWeight: 800, color: 'white', marginBottom: '10px' }}>
            Welcome back, Admin
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '0.95rem', lineHeight: '1.5' }}>
            Here is your sales pipeline status. Submissions from the simulator landing page will show up instantly in real-time. Try creating some leads using the simulator!
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', zIndex: 1 }}>
          <button onClick={() => setActiveTab('simulator')} className="btn btn-primary">
            <Zap style={{ width: '16px', height: '16px' }} />
            Open Contact Form Simulator
          </button>
          <button onClick={() => setActiveTab('board')} className="btn btn-secondary">
            View Kanban Board
          </button>
        </div>
        
        {/* Futuristic glowing backdrop orb */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '250px',
          height: '250px',
          background: 'rgba(124, 58, 237, 0.15)',
          filter: 'blur(80px)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>
      </div>

      {/* Stats Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
        gap: '20px' 
      }}>
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx} 
              className="glass-card" 
              style={{ 
                padding: '20px', 
                background: `linear-gradient(to bottom, rgba(16, 20, 38, 0.4), rgba(16, 20, 38, 0.7)), ${stat.bgGlow}`,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '140px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {stat.title}
                </span>
                <div style={{ 
                  background: 'rgba(255, 255, 255, 0.04)', 
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '10px',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon style={{ width: '18px', height: '18px', color: stat.color }} />
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: '1.75rem', fontFamily: 'var(--font-family-display)', fontWeight: 700, color: 'white', marginBottom: '4px' }}>
                  {stat.value}
                </h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {stat.subText}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Split: Recent Leads & Source Distribution */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '2fr 1fr', 
        gap: '24px',
        alignItems: 'stretch'
      }}>
        
        {/* Recent Leads Feed */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Recent Lead Activities</h3>
            <button onClick={() => setActiveTab('table')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>
              View All Leads <ArrowRight style={{ width: '14px', height: '14px' }} />
            </button>
          </div>

          {recentLeads.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No leads available. Go to the simulator and submit a contact form response.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentLeads.map((lead) => (
                <div 
                  key={lead.id}
                  onClick={() => handleLeadClick(lead.id)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.3)';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '50%', 
                      background: lead.status === 'New' ? 'var(--color-new-bg)' : lead.status === 'Contacted' ? 'var(--color-contacted-bg)' : 'var(--color-converted-bg)',
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontWeight: 600,
                      color: lead.status === 'New' ? 'var(--color-new)' : lead.status === 'Contacted' ? 'var(--color-contacted)' : 'var(--color-converted)',
                      fontSize: '0.9rem'
                    }}>
                      {lead.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', color: 'white', fontWeight: 600 }}>{lead.name}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {lead.company ? `${lead.company} • ` : ''}{lead.email}
                      </p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`badge badge-${lead.status.toLowerCase()}`}>
                        {lead.status}
                      </span>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
                      {formatCurrency(lead.value)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lead Source Distribution */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Acquisition Channels</h3>
          
          {sources.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No lead channels recorded.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center', height: '100%' }}>
              {sources.map((src, idx) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{src.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      <strong>{src.count}</strong> ({src.percentage}%)
                    </span>
                  </div>
                  
                  {/* Glowing progress track */}
                  <div style={{ 
                    height: '8px', 
                    background: 'rgba(255, 255, 255, 0.03)', 
                    borderRadius: '4px', 
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                  }}>
                    <div style={{
                      width: `${src.percentage}%`,
                      height: '100%',
                      borderRadius: '4px',
                      background: idx % 3 === 0 
                        ? 'var(--primary-gradient)' 
                        : idx % 3 === 1 
                          ? 'var(--secondary-gradient)' 
                          : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      boxShadow: '0 0 10px rgba(124, 58, 237, 0.2)'
                    }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
