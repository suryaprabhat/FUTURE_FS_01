import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import LeadBoard from './components/LeadBoard';
import LeadTable from './components/LeadTable';
import LeadDetails from './components/LeadDetails';
import ContactFormSimulator from './components/ContactFormSimulator';
import Login from './components/Login';
import { io } from 'socket.io-client';
import { Sparkles, Terminal, Bell } from 'lucide-react';

// Sub-component wrapper that has access to AuthContext
const CRMContainer = () => {
  const { token, authHeaders } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [leads, setLeads] = useState([]);
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  
  // Real-time socket states
  const [socketConnected, setSocketConnected] = useState(false);
  const socketRef = useRef(null);
  
  // Floating banner notification states
  const [notification, setNotification] = useState(null);

  // Fetch leads list from backend when token changes
  useEffect(() => {
    if (!token) {
      setLeads([]);
      return;
    }

    const fetchLeads = async () => {
      try {
        const response = await fetch('/api/leads', {
          headers: authHeaders()
        });
        if (response.ok) {
          const data = await response.json();
          setLeads(data);
        } else {
          console.error('Failed to load leads list');
        }
      } catch (err) {
        console.error('Error fetching leads list', err);
      }
    };

    fetchLeads();
  }, [token]);

  // Set up WebSockets connection via Socket.io
  useEffect(() => {
    // Connect to the backend socket server
    // In dev mode, express is proxied, so we connect directly to origin or backend port
    const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
    const socket = io(socketUrl);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket.io connected to server');
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket.io disconnected');
      setSocketConnected(false);
    });

    // Handle real-time lead submission broadcast
    socket.on('new_lead', (newLead) => {
      // Prepend the new lead
      setLeads(prev => [newLead, ...prev]);
      
      // Trigger a beautiful floating notification banner
      setNotification({
        id: Date.now(),
        message: `New Lead Ingested: ${newLead.name} from ${newLead.source} (${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(newLead.value)})`
      });

      // Automatically hide notification after 5 seconds
      setTimeout(() => {
        setNotification(null);
      }, 5000);
    });

    // Handle real-time lead updates (like Kanban drag status)
    socket.on('update_lead', (updatedLead) => {
      setLeads(prev => prev.map(l => l.id === updatedLead.id ? { ...l, ...updatedLead } : l));
    });

    // Handle real-time lead deletions
    socket.on('delete_lead', ({ id }) => {
      setLeads(prev => prev.filter(l => l.id !== id));
      if (selectedLeadId === id) {
        setSelectedLeadId(null);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [selectedLeadId]);

  // CRUD operation callbacks
  const handleUpdateLeadStatus = async (leadId, newStatus) => {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      // UI update is automatically broadcasted by Socket.io,
      // but we update locally as fallback to make it immediate
      const updated = await response.json();
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, ...updated } : l));
    } catch (err) {
      console.error('Error updating lead status', err);
    }
  };

  const handleCreateLead = async (leadData) => {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify(leadData)
      });
      if (response.ok) {
        // UI updates are handled in Socket.io client list triggers
        const created = await response.json();
        setLeads(prev => [created, ...prev]);
      } else {
        alert('Failed to manually create lead');
      }
    } catch (err) {
      console.error('Error creating manual lead', err);
    }
  };

  const handleDeleteLead = async (leadId) => {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      if (response.ok) {
        setLeads(prev => prev.filter(l => l.id !== leadId));
        if (selectedLeadId === leadId) {
          setSelectedLeadId(null);
        }
      } else {
        alert('Failed to delete lead');
      }
    } catch (err) {
      console.error('Error deleting lead', err);
    }
  };

  const handleUpdateLeadLocal = (updatedLead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? { ...l, ...updatedLead } : l));
  };

  // 1. GUEST VIEWS: NOT LOGGED IN
  if (!token) {
    if (activeTab === 'simulator') {
      return (
        <div className="app-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className="btn btn-secondary" 
              style={{ fontSize: '0.85rem' }}
            >
              ← Back to Admin Login
            </button>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Form submissions will be cached for ingestion when you log in.
            </span>
          </div>
          <ContactFormSimulator />
        </div>
      );
    }
    
    return (
      <div className="app-container">
        <Login />
        {/* Simple footer redirection to simulator */}
        <div style={{ textAlign: 'center', marginTop: '-30px' }}>
          <button 
            onClick={() => setActiveTab('simulator')} 
            className="btn btn-secondary"
            style={{ border: '1px dashed rgba(59, 130, 246, 0.4)', color: '#93c5fd' }}
          >
            Open Live Form simulator
          </button>
        </div>
      </div>
    );
  }

  // 2. ADMIN VIEWS: LOGGED IN
  return (
    <div className="app-container">
      {/* Real-time Toast Banner */}
      {notification && (
        <div className="notification-banner">
          <Bell style={{ width: '18px', height: '18px', color: '#f59e0b' }} />
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>✕</button>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        socketConnected={socketConnected} 
      />

      {/* Primary Tab Outlet */}
      <main style={{ marginTop: '8px' }}>
        {activeTab === 'dashboard' && (
          <Dashboard 
            leads={leads} 
            setActiveTab={setActiveTab} 
            setSelectedLeadId={setSelectedLeadId} 
          />
        )}
        
        {activeTab === 'board' && (
          <LeadBoard 
            leads={leads} 
            onUpdateLeadStatus={handleUpdateLeadStatus} 
            setSelectedLeadId={setSelectedLeadId} 
          />
        )}

        {activeTab === 'table' && (
          <LeadTable 
            leads={leads} 
            onCreateLead={handleCreateLead} 
            onDeleteLead={handleDeleteLead} 
            setSelectedLeadId={setSelectedLeadId} 
          />
        )}

        {activeTab === 'simulator' && (
          <ContactFormSimulator />
        )}
      </main>

      {/* Side Slide-out Drawer Panel */}
      {selectedLeadId && (
        <LeadDetails 
          leadId={selectedLeadId} 
          onClose={() => setSelectedLeadId(null)} 
          onUpdateLead={handleUpdateLeadLocal} 
          authHeaders={authHeaders} 
        />
      )}
    </div>
  );
};

// Top-level Application Coordinator
const App = () => {
  return (
    <AuthProvider>
      <CRMContainer />
    </AuthProvider>
  );
};

export default App;
