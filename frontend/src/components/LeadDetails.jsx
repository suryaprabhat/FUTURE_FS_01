import React, { useState, useEffect } from 'react';
import { X, Edit2, Check, User, Mail, Phone, Briefcase, FileText, Calendar, DollarSign, Send, MessageSquare, Clock, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LeadDetails = ({ leadId, onClose, onUpdateLead, authHeaders }) => {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: '',
    value: '',
    status: '',
    message: ''
  });

  // Fetch lead details on mount or leadId change
  useEffect(() => {
    if (!leadId) return;
    
    const fetchLeadDetails = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/leads/${leadId}`, {
          headers: authHeaders()
        });
        if (response.ok) {
          const data = await response.json();
          setLead(data);
          setEditForm({
            name: data.name,
            email: data.email,
            phone: data.phone || '',
            company: data.company || '',
            source: data.source || 'Website Form',
            value: data.value || 0,
            status: data.status || 'New',
            message: data.message || ''
          });
        } else {
          console.error('Failed to fetch lead details');
          onClose();
        }
      } catch (err) {
        console.error('Error fetching lead details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeadDetails();
  }, [leadId]);

  // Handle Edit Form Submission
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify(editForm)
      });

      if (response.ok) {
        const updated = await response.json();
        // Update local state
        setLead(prev => ({ ...prev, ...updated }));
        setIsEditing(false);
        // Alert parent container to refresh global list
        onUpdateLead(updated);
      } else {
        alert('Failed to update lead');
      }
    } catch (err) {
      console.error('Error updating lead', err);
    }
  };

  // Add Note Submission
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const response = await fetch(`/api/leads/${leadId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({ content: newNote })
      });

      if (response.ok) {
        const addedNote = await response.json();
        // Add note to local state timeline
        setLead(prev => ({
          ...prev,
          notes: [addedNote, ...(prev.notes || [])]
        }));
        setNewNote('');
        
        // Notify parent that lead updated (to update recent list timestamps)
        onUpdateLead({ ...lead, updatedAt: new Date().toISOString() });
      } else {
        alert('Failed to post note');
      }
    } catch (err) {
      console.error('Error creating note', err);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (!leadId) return null;

  return (
    <div>
      {/* Dark overlay backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 1400,
          animation: 'slideIn 0.2s ease-out'
        }}
      ></div>

      {/* Side drawer */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          height: '100vh',
          width: '550px',
          maxWidth: '100%',
          background: '#0a0d1a',
          borderLeft: '1px solid var(--border-color)',
          boxShadow: '-10px 0 40px rgba(0,0,0,0.6)',
          zIndex: 1500,
          display: 'flex',
          flexDirection: 'column',
          transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lead profile /</span>
            <span style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600 }}>
              {loading ? 'Loading...' : lead?.name}
            </span>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            {!loading && !isEditing && (
              <button 
                onClick={() => setIsEditing(true)} 
                className="btn btn-secondary btn-icon"
                title="Edit Client Info"
                style={{ width: '36px', height: '36px' }}
              >
                <Edit2 style={{ width: '15px', height: '15px' }} />
              </button>
            )}
            <button 
              onClick={onClose} 
              className="btn btn-secondary btn-icon"
              style={{ width: '36px', height: '36px' }}
            >
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-secondary)' }}>
            Loading lead profile information...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
            
            {/* Lead Meta Summary */}
            <div style={{ padding: '24px', background: 'linear-gradient(to bottom, rgba(124, 58, 237, 0.05), transparent)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span className={`badge badge-${lead.status.toLowerCase()}`} style={{ fontSize: '0.8rem' }}>
                  {lead.status}
                </span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white', fontFamily: 'var(--font-family-display)' }}>
                  {formatCurrency(lead.value)}
                </span>
              </div>
              
              <h2 style={{ fontSize: '1.5rem', color: 'white', fontWeight: 700, marginBottom: '6px' }}>{lead.name}</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {lead.company ? `${lead.company} • ` : ''}Acquired via {lead.source}
              </p>
            </div>

            {/* Editable Profile Details */}
            {isEditing ? (
              <form onSubmit={handleSave} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Client Name</label>
                    <input 
                      type="text" 
                      value={editForm.name} 
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      required
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Email Address</label>
                    <input 
                      type="email" 
                      value={editForm.email} 
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      required
                      className="form-input"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="text" 
                      value={editForm.phone} 
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Company</label>
                    <input 
                      type="text" 
                      value={editForm.company} 
                      onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Deal Value ($)</label>
                    <input 
                      type="number" 
                      value={editForm.value} 
                      onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
                      className="form-input"
                      min="0"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Lead Status</label>
                    <select 
                      value={editForm.status} 
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="form-select"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Client Message</label>
                  <textarea 
                    value={editForm.message} 
                    onChange={(e) => setEditForm({ ...editForm, message: e.target.value })}
                    className="form-textarea"
                    style={{ minHeight: '70px' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button type="button" onClick={() => setIsEditing(false)} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ gap: '4px' }}>
                    <Check style={{ width: '16px', height: '16px' }} /> Save Changes
                  </button>
                </div>
              </form>
            ) : (
              /* Static View Details */
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.9rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Mail style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
                    <a href={`mailto:${lead.email}`} style={{ color: '#a78bfa', textDecoration: 'none' }}>{lead.email}</a>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Phone style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
                    {lead.phone ? <a href={`tel:${lead.phone}`} style={{ color: '#a78bfa', textDecoration: 'none' }}>{lead.phone}</a> : <span style={{ color: 'var(--text-muted)' }}>No phone</span>}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Briefcase style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
                    <span>Company: <strong>{lead.company || 'Not Specified'}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
                    <Globe style={{ width: '16px', height: '16px', color: 'var(--text-muted)' }} />
                    <span>Channel: <strong>{lead.source}</strong></span>
                  </div>
                </div>

                {lead.message && (
                  <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText style={{ width: '12px', height: '12px' }} /> INITIAL MESSAGE
                    </span>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4', fontStyle: 'italic' }}>
                      "{lead.message}"
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Note Logging Area */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 style={{ fontSize: '1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare style={{ width: '16px', height: '16px', color: 'var(--primary)' }} /> Log Call or Note
              </h3>
              
              <form onSubmit={handleAddNote} style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Type a follow-up log (e.g. Left voicemail, called client...)"
                  className="form-input"
                  style={{ flex: 1, height: '42px' }}
                />
                <button type="submit" className="btn btn-primary" style={{ width: '42px', height: '42px', padding: 0 }}>
                  <Send style={{ width: '16px', height: '16px' }} />
                </button>
              </form>
            </div>

            {/* Timeline Feed */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Clock style={{ width: '16px', height: '16px', color: 'var(--primary)' }} /> Activity Timeline
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', position: 'relative', paddingLeft: '20px' }}>
                {/* Timeline vertical bar */}
                <div style={{
                  position: 'absolute',
                  top: '8px',
                  left: '4px',
                  bottom: '10px',
                  width: '2px',
                  background: 'rgba(255,255,255,0.05)'
                }}></div>

                {/* Follow-up Notes Timeline */}
                {lead.notes && lead.notes.map((note) => (
                  <div key={note.id} style={{ position: 'relative' }}>
                    {/* Timeline Node Bullet */}
                    <span style={{
                      position: 'absolute',
                      left: '-20px',
                      top: '4px',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      border: '2px solid #0a0d1a',
                      boxShadow: '0 0 8px var(--primary)'
                    }}></span>

                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#c084fc' }}>Admin Note</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {new Date(note.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                        {note.content}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Initial Lead Created Timeline Node */}
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute',
                    left: '-20px',
                    top: '4px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#10b981',
                    border: '2px solid #0a0d1a',
                    boxShadow: '0 0 8px #10b981'
                  }}></span>

                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#34d399' }}>Lead Ingested</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(lead.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      Lead record generated successfully via <strong>{lead.source}</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default LeadDetails;
