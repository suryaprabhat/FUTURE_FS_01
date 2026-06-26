import React, { useState } from 'react';
import { Search, Filter, ArrowUpDown, Trash2, Plus, X, Globe, User, Phone, Briefcase, Mail, DollarSign } from 'lucide-react';

const LeadTable = ({ leads, onCreateLead, onDeleteLead, setSelectedLeadId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' or 'desc'
  
  // Modal states for creating a new lead
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: 'Manual Add',
    value: '',
    message: ''
  });

  // Extract unique sources for filter dropdown
  const uniqueSources = ['All', ...new Set(leads.map(l => l.source || 'Website Form'))];

  // Sorting handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc'); // default to desc for new fields
    }
  };

  // Delete handler with confirmation
  const handleDeleteClick = (e, id, name) => {
    e.stopPropagation(); // prevent opening lead detail modal
    if (window.confirm(`Are you sure you want to delete lead "${name}"? This will delete all linked follow-up notes as well.`)) {
      onDeleteLead(id);
    }
  };

  // Submit manual lead
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newLead.name || !newLead.email) {
      alert('Name and Email are required.');
      return;
    }
    onCreateLead(newLead);
    setNewLead({
      name: '',
      email: '',
      phone: '',
      company: '',
      source: 'Manual Add',
      value: '',
      message: ''
    });
    setIsModalOpen(false);
  };

  // Filtering and Sorting logic
  const filteredLeads = leads
    .filter((lead) => {
      const matchText = (
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (lead.company && lead.company.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      const matchStatus = statusFilter === 'All' || lead.status === statusFilter;
      const matchSource = sourceFilter === 'All' || lead.source === sourceFilter;
      
      return matchText && matchStatus && matchSource;
    })
    .sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'value') {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else {
        aVal = String(aVal || '').toLowerCase();
        bVal = String(bVal || '').toLowerCase();
      }

      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Table Toolbar controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* Search & Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', flex: 1, minWidth: '300px' }}>
          
          {/* Search Box */}
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search leads, emails, companies..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ width: '100%', paddingLeft: '38px', height: '42px' }}
            />
          </div>

          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status:</span>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-select"
              style={{ height: '42px', padding: '0 12px' }}
            >
              <option value="All">All Stages</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Converted">Converted</option>
            </select>
          </div>

          {/* Source Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Source:</span>
            <select 
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="form-select"
              style={{ height: '42px', padding: '0 12px' }}
            >
              {uniqueSources.map((src, i) => (
                <option key={i} value={src}>{src}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Create Lead Trigger */}
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ height: '42px' }}>
          <Plus style={{ width: '16px', height: '16px' }} /> Add Deal Lead
        </button>
      </div>

      {/* Database Grid Container */}
      <div className="glass-card" style={{ padding: '0', overflowX: 'auto', border: '1px solid var(--border-color)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
              <th onClick={() => handleSort('name')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Lead Name <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th onClick={() => handleSort('company')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Company <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th onClick={() => handleSort('source')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Source <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th onClick={() => handleSort('value')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Value <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th onClick={() => handleSort('status')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Status <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th onClick={() => handleSort('createdAt')} style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer' }}>
                Created <ArrowUpDown style={{ width: '12px', height: '12px', marginLeft: '6px', display: 'inline' }} />
              </th>
              <th style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, width: '80px', textAlign: 'center' }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No matching leads found.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr 
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  style={{ 
                    borderBottom: '1px solid rgba(255,255,255,0.04)', 
                    cursor: 'pointer',
                    transition: 'background var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {/* Name and Email */}
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, color: 'white', fontSize: '0.95rem' }}>{lead.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.email}</span>
                    </div>
                  </td>
                  {/* Company */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {lead.company || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}
                  </td>
                  {/* Source */}
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '12px' }}>
                      {lead.source}
                    </span>
                  </td>
                  {/* Value */}
                  <td style={{ padding: '14px 20px', fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>
                    {formatCurrency(lead.value)}
                  </td>
                  {/* Status Badge */}
                  <td style={{ padding: '14px 20px' }}>
                    <span className={`badge badge-${lead.status.toLowerCase()}`}>
                      {lead.status}
                    </span>
                  </td>
                  {/* Created date */}
                  <td style={{ padding: '14px 20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {new Date(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  {/* Delete button */}
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <button 
                      onClick={(e) => handleDeleteClick(e, lead.id, lead.name)}
                      className="btn btn-danger btn-icon"
                      style={{ width: '30px', height: '30px' }}
                      title="Delete Lead"
                    >
                      <Trash2 style={{ width: '14px', height: '14px' }} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Add Lead Modal Dialog */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '500px', maxWidth: '90%', border: '1px solid rgba(124, 58, 237, 0.3)' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Create New Lead Deal</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="btn btn-secondary btn-icon"
                style={{ width: '32px', height: '32px' }}
              >
                <X style={{ width: '16px', height: '16px' }} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Client Name *</label>
                  <input 
                    type="text" 
                    value={newLead.name}
                    onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                    required
                    className="form-input"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email Address *</label>
                  <input 
                    type="email" 
                    value={newLead.email}
                    onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                    required
                    className="form-input"
                    placeholder="jane@company.com"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="text" 
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Company Name</label>
                  <input 
                    type="text" 
                    value={newLead.company}
                    onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                    className="form-input"
                    placeholder="Acme Corp"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Acquisition Channel</label>
                  <select 
                    value={newLead.source}
                    onChange={(e) => setNewLead({ ...newLead, source: e.target.value })}
                    className="form-select"
                  >
                    <option value="Manual Add">Manual Add</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Google Search">Google Search</option>
                    <option value="Referral">Referral</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Estimated Deal Value ($)</label>
                  <input 
                    type="number" 
                    value={newLead.value}
                    onChange={(e) => setNewLead({ ...newLead, value: e.target.value })}
                    className="form-input"
                    placeholder="3500"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Project Details / Message</label>
                <textarea 
                  value={newLead.message}
                  onChange={(e) => setNewLead({ ...newLead, message: e.target.value })}
                  className="form-textarea"
                  placeholder="Describe client requirements..."
                  style={{ minHeight: '80px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadTable;
