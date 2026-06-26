import React, { useState } from 'react';
import { DollarSign, MessageSquare, Briefcase, Plus, ArrowRight, ArrowLeft } from 'lucide-react';

const LeadBoard = ({ leads, onUpdateLeadStatus, setSelectedLeadId }) => {
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);

  const columns = [
    { id: 'New', title: 'New Leads', color: 'var(--color-new)', border: 'rgba(59, 130, 246, 0.2)' },
    { id: 'Contacted', title: 'Contacted', color: 'var(--color-contacted)', border: 'rgba(245, 158, 11, 0.2)' },
    { id: 'Converted', title: 'Converted / Won', color: 'var(--color-converted)', border: 'rgba(16, 185, 129, 0.2)' }
  ];

  // Group leads by status
  const groupedLeads = {
    New: leads.filter(l => l.status === 'New'),
    Contacted: leads.filter(l => l.status === 'Contacted'),
    Converted: leads.filter(l => l.status === 'Converted')
  };

  // Format currency helper
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  // HTML5 Drag & Drop handlers
  const handleDragStart = (e, leadId) => {
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    if (draggedOverColumn !== columnId) {
      setDraggedOverColumn(columnId);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const leadId = e.dataTransfer.getData('text/plain');
    if (leadId) {
      onUpdateLeadStatus(leadId, targetStatus);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 180px)', minHeight: '500px' }}>
      
      {/* Board Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'white' }}>Deal Pipeline</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Drag and drop cards or click action arrows to change deal stage status.
          </p>
        </div>
        
        {/* Total Value pipeline tracker */}
        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pipeline Value:</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
            {formatCurrency(leads.reduce((a, c) => a + (c.value || 0), 0))}
          </span>
        </div>
      </div>

      {/* Board Columns Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
        gap: '20px', 
        height: '100%', 
        alignItems: 'stretch'
      }}>
        {columns.map((col) => {
          const colLeads = groupedLeads[col.id] || [];
          const colValue = colLeads.reduce((a, c) => a + (c.value || 0), 0);
          const isOver = draggedOverColumn === col.id;

          return (
            <div 
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              style={{
                background: isOver ? 'rgba(124, 58, 237, 0.05)' : 'rgba(16, 20, 38, 0.3)',
                backdropFilter: 'blur(10px)',
                border: isOver ? '2px dashed var(--primary)' : `1px solid ${col.border}`,
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                padding: '16px',
                transition: 'all 0.20s ease',
              }}
            >
              {/* Column Title Block */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ 
                    display: 'inline-block', 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    background: col.color,
                    boxShadow: `0 0 8px ${col.color}`
                  }}></span>
                  <h3 style={{ fontSize: '1.05rem', color: 'white', fontWeight: 600 }}>{col.title}</h3>
                  <span style={{ 
                    background: 'rgba(255,255,255,0.04)', 
                    color: 'var(--text-secondary)', 
                    borderRadius: '20px', 
                    padding: '2px 8px', 
                    fontSize: '0.75rem', 
                    fontWeight: 600 
                  }}>
                    {colLeads.length}
                  </span>
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {formatCurrency(colValue)}
                </span>
              </div>

              {/* Lead Cards List Container */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '12px', 
                overflowY: 'auto',
                flex: 1,
                paddingRight: '4px'
              }}>
                {colLeads.length === 0 ? (
                  <div style={{ 
                    padding: '40px 0', 
                    textAlign: 'center', 
                    color: 'var(--text-muted)', 
                    fontSize: '0.85rem',
                    border: '1px dashed rgba(255,255,255,0.02)',
                    borderRadius: '10px',
                    margin: 'auto 0'
                  }}>
                    Drag deals here
                  </div>
                ) : (
                  colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead.id)}
                      onClick={() => setSelectedLeadId(lead.id)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        padding: '16px',
                        cursor: 'grab',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = col.color;
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0,0,0,0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-color)';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* Card Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '12px' }}>
                          {lead.source}
                        </span>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'white' }}>
                          {formatCurrency(lead.value)}
                        </span>
                      </div>

                      {/* Lead Name & Details */}
                      <h4 style={{ fontSize: '0.95rem', color: 'white', fontWeight: 600, marginBottom: '4px' }}>{lead.name}</h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginBottom: '10px' }}>
                        {lead.company && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            <Briefcase style={{ width: '12px', height: '12px' }} />
                            <span>{lead.company}</span>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <MessageSquare style={{ width: '12px', height: '12px' }} />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                            {lead.message || 'No message provided'}
                          </span>
                        </div>
                      </div>

                      {/* Footer Actions (Quick Arrows for mobile/fallback) */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {new Date(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        
                        <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                          {col.id !== 'New' && (
                            <button
                              onClick={() => onUpdateLeadStatus(lead.id, col.id === 'Converted' ? 'Contacted' : 'New')}
                              className="btn btn-secondary btn-icon"
                              style={{ width: '24px', height: '24px', borderRadius: '4px' }}
                              title="Move Left"
                            >
                              <ArrowLeft style={{ width: '12px', height: '12px' }} />
                            </button>
                          )}
                          {col.id !== 'Converted' && (
                            <button
                              onClick={() => onUpdateLeadStatus(lead.id, col.id === 'New' ? 'Contacted' : 'Converted')}
                              className="btn btn-secondary btn-icon"
                              style={{ width: '24px', height: '24px', borderRadius: '4px' }}
                              title="Move Right"
                            >
                              <ArrowRight style={{ width: '12px', height: '12px' }} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeadBoard;
