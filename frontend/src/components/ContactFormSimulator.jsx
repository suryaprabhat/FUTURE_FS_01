import React, { useState } from 'react';
import { Send, Globe, Database, Terminal, ArrowRight, Zap, CheckCircle2, Server, HelpCircle } from 'lucide-react';

const ContactFormSimulator = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    value: '3500',
    message: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState([
    { id: 1, label: 'Idle - Awaiting Client Input', active: true, done: false, error: false },
    { id: 2, label: 'POST request payload to /api/leads', active: false, done: false, error: false },
    { id: 3, label: 'Express server verifies data & writes to DB', active: false, done: false, error: false },
    { id: 4, label: 'Socket.io broadcasts `new_lead` socket event', active: false, done: false, error: false },
    { id: 5, label: 'CRM Dashboard catches event & updates UI', active: false, done: false, error: false }
  ]);

  const updateStep = (id, active, done, error = false) => {
    setPipelineSteps(prev => prev.map(step => 
      step.id === id ? { ...step, active, done, error } : step
    ));
  };

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      alert('Please fill out Name and Email.');
      return;
    }

    setLoading(true);
    setSubmitted(false);
    
    // Reset steps
    setPipelineSteps(steps => steps.map((s, idx) => ({
      ...s,
      active: idx === 0,
      done: false
    })));

    try {
      // Step 1: Form Filled
      updateStep(1, false, true);
      updateStep(2, true, false);
      await delay(800);

      // Trigger actual network request
      updateStep(2, false, true);
      updateStep(3, true, false);
      
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          source: 'Website Form' // Source set specifically to demonstrate form capture
        })
      });

      if (!response.ok) {
        throw new Error('API submission failed');
      }

      const data = await response.json();
      await delay(800);

      // Step 3: Saved in DB
      updateStep(3, false, true);
      updateStep(4, true, false);
      await delay(800);

      // Step 4: Socket Broadcasted
      updateStep(4, false, true);
      updateStep(5, true, false);
      await delay(600);

      // Step 5: Dashboard Updated
      updateStep(5, false, true);
      
      setSubmitted(true);
      setForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        value: '3500',
        message: ''
      });

    } catch (error) {
      console.error(error);
      setPipelineSteps(prev => prev.map(s => s.active ? { ...s, error: true } : s));
      alert('Simulation error. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'stretch' }}>
      
      {/* Left Column: Mock Website Form */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
        
        {/* Mock browser header */}
        <div style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span>
            <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }}></span>
            <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '4px', padding: '2px 14px', flex: 1, fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Globe style={{ width: '10px', height: '10px' }} />
            <span>https://auradigital.agency/contact</span>
          </div>
        </div>

        {/* Landing Page Contact Body */}
        <div style={{ padding: '30px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.5rem', color: 'white', fontFamily: 'var(--font-family-display)', fontWeight: 700, marginBottom: '6px' }}>
              Let's create something great.
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              Aura Agency builds high-end digital products. Fill out the contact form below and check out the interactive visualizer on the right.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: 'white' }}>Full Name *</label>
                <input 
                  type="text" 
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Steve Jobs"
                  required
                  className="form-input"
                  disabled={loading}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: 'white' }}>Email Address *</label>
                <input 
                  type="email" 
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="steve@apple.com"
                  required
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: 'white' }}>Phone</label>
                <input 
                  type="text" 
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 012-3456"
                  className="form-input"
                  disabled={loading}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ color: 'white' }}>Company</label>
                <input 
                  type="text" 
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Apple Inc."
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: 'white' }}>Estimated Budget / Deal Value ($)</label>
              <input 
                type="number" 
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder="Budget value"
                className="form-input"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: 'white' }}>Project Description / Message</label>
              <textarea 
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="We want to design a new mobile app that connects clients to advisors..."
                className="form-textarea"
                style={{ minHeight: '80px' }}
                disabled={loading}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '44px', fontWeight: 600 }} disabled={loading}>
              {loading ? (
                <span>Ingesting Lead Details...</span>
              ) : submitted ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><CheckCircle2 style={{ width: '18px', height: '18px' }} /> Lead Transmitted! Submit Another</span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Send style={{ width: '16px', height: '16px' }} /> Send Message</span>
              )}
            </button>
          </form>

          {submitted && (
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#a7f3d0', padding: '12px 16px', borderRadius: '8px', fontSize: '0.85rem', lineHeight: '1.4' }}>
              <strong>🎉 Real-time Capture Confirmed:</strong> The Express API processed this payload, updated the database, and pushed a socket alert. If you check the <strong>Dashboard</strong> or <strong>Kanban Board</strong> tab, the lead card will be active!
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Visualizer Pipeline */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(124, 58, 237, 0.2)' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap style={{ width: '18px', height: '18px', color: 'var(--primary)' }} /> Lead Ingestion Pipeline
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            This trace logs step-by-step API transactions and WebSockets triggers during submission.
          </p>
        </div>

        {/* Trace Stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, justifyContent: 'center' }}>
          {pipelineSteps.map((step) => (
            <div 
              key={step.id} 
              style={{
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                background: step.active 
                  ? 'rgba(124, 58, 237, 0.08)' 
                  : step.done 
                    ? 'rgba(16, 185, 129, 0.04)' 
                    : 'transparent',
                border: step.active 
                  ? '1px solid rgba(124, 58, 237, 0.3)' 
                  : step.done 
                    ? '1px solid rgba(16, 185, 129, 0.2)' 
                    : '1px solid transparent',
                borderRadius: '8px',
                padding: '10px 14px',
                transition: 'all 0.25s ease'
              }}
            >
              {/* Icon Status Indicator */}
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 600,
                background: step.error
                  ? 'rgba(239, 68, 68, 0.2)'
                  : step.done
                    ? 'rgba(16, 185, 129, 0.2)'
                    : step.active
                      ? 'rgba(124, 58, 237, 0.2)'
                      : 'rgba(255, 255, 255, 0.03)',
                color: step.error
                  ? '#ef4444'
                  : step.done
                    ? '#10b981'
                    : step.active
                      ? '#c084fc'
                      : 'var(--text-muted)',
                border: step.active ? '1px solid rgba(124, 58, 237, 0.5)' : '1px solid transparent',
                boxShadow: step.active ? '0 0 8px rgba(124, 58, 237, 0.2)' : 'none'
              }}>
                {step.done ? '✓' : step.id}
              </div>

              <div style={{ flex: 1 }}>
                <span style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: step.active || step.done ? 600 : 400,
                  color: step.error 
                    ? '#fca5a5' 
                    : step.done 
                      ? '#a7f3d0' 
                      : step.active 
                        ? 'white' 
                        : 'var(--text-secondary)'
                }}>
                  {step.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Under the hood info block */}
        <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '14px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <Terminal style={{ width: '18px', height: '18px', color: 'var(--text-muted)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h5 style={{ fontSize: '0.8rem', color: 'white', fontWeight: 600, marginBottom: '2px' }}>System Architecture Trace</h5>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              The client forms operate publicly. The dashboard dashboard processes client leads strictly securely using JWT headers.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ContactFormSimulator;
