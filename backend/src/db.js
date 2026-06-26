const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const NOTES_FILE = path.join(DATA_DIR, 'notes.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure database files exist and are seeded
function initDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Helper to safely write JSON
  const writeJson = (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  };

  // 1. Initialize Users
  if (!fs.existsSync(USERS_FILE)) {
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync('admin123', salt);
    const defaultUser = {
      id: uuidv4(),
      email: 'admin@minicrm.com',
      password: hashedPassword,
      name: 'Admin Manager'
    };
    writeJson(USERS_FILE, [defaultUser]);
    console.log('Seeded database with default admin user: admin@minicrm.com / admin123');
  }

  // 2. Initialize Leads & Notes
  if (!fs.existsSync(LEADS_FILE)) {
    const lead1Id = uuidv4();
    const lead2Id = uuidv4();
    const lead3Id = uuidv4();
    const lead4Id = uuidv4();

    const seedLeads = [
      {
        id: lead1Id,
        name: 'John Doe',
        email: 'john@companya.com',
        phone: '+1 (555) 123-4567',
        company: 'Company A',
        source: 'Website Form',
        status: 'New',
        value: 2500,
        message: 'Hi there! We are looking for an agency to rebuild our corporate website and set up an e-commerce storefront. We would love to schedule a demo and get a price estimate.',
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(), // 2 hours ago
        updatedAt: new Date(Date.now() - 2 * 3600000).toISOString()
      },
      {
        id: lead2Id,
        name: 'Sarah Jenkins',
        email: 'sarah@designhouse.io',
        phone: '+1 (555) 987-6543',
        company: 'DesignHouse',
        source: 'LinkedIn',
        status: 'Contacted',
        value: 4800,
        message: 'Reaching out to see if you have capacity for custom API development next month.',
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(), // 1 day ago
        updatedAt: new Date(Date.now() - 4 * 3600000).toISOString()
      },
      {
        id: lead3Id,
        name: 'Alex Rivera',
        email: 'alex.rivera@techflow.dev',
        phone: '+1 (555) 246-8101',
        company: 'TechFlow Solutions',
        source: 'Referral',
        status: 'Converted',
        value: 12000,
        message: 'Recommended by Mark. Need a high-performance database setup built with Express and PostgreSQL.',
        createdAt: new Date(Date.now() - 5 * 24 * 3600000).toISOString(), // 5 days ago
        updatedAt: new Date(Date.now() - 1 * 24 * 3600000).toISOString()
      },
      {
        id: lead4Id,
        name: 'Emma Watson',
        email: 'emma@watsonmedia.co',
        phone: '+1 (555) 369-1215',
        company: 'Watson Media',
        source: 'Google Search',
        status: 'New',
        value: 1800,
        message: 'I saw your SEO services and wanted to talk about a potential audit for our brand website.',
        createdAt: new Date(Date.now() - 30 * 60000).toISOString(), // 30 mins ago
        updatedAt: new Date(Date.now() - 30 * 60000).toISOString()
      }
    ];

    const seedNotes = [
      {
        id: uuidv4(),
        leadId: lead2Id,
        content: 'Emailed Sarah the portfolio link and suggested meeting on Thursday at 2 PM.',
        createdAt: new Date(Date.now() - 20 * 3600000).toISOString()
      },
      {
        id: uuidv4(),
        leadId: lead2Id,
        content: 'Sarah replied. Call is set. She is interested in our standard backend package.',
        createdAt: new Date(Date.now() - 4 * 3600000).toISOString()
      },
      {
        id: uuidv4(),
        leadId: lead3Id,
        content: 'Initial discovery call completed. Alex signed the project agreement for $12k!',
        createdAt: new Date(Date.now() - 2 * 24 * 3600000).toISOString()
      },
      {
        id: uuidv4(),
        leadId: lead3Id,
        content: 'Setup Git repository and shared details with Alex\'s internal tech team.',
        createdAt: new Date(Date.now() - 1 * 24 * 3600000).toISOString()
      }
    ];

    writeJson(LEADS_FILE, seedLeads);
    writeJson(NOTES_FILE, seedNotes);
    console.log('Seeded database with initial leads and follow-up notes.');
  }

  // Make sure files exist
  if (!fs.existsSync(NOTES_FILE)) writeJson(NOTES_FILE, []);
}

// Database helper functions
const db = {
  readData: (filePath) => {
    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  },

  writeData: (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  },

  // Users Database Layer
  getUsers: () => db.readData(USERS_FILE),
  getUserByEmail: (email) => {
    const users = db.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  createUser: (user) => {
    const users = db.getUsers();
    const newUser = { id: uuidv4(), ...user };
    users.push(newUser);
    db.writeData(USERS_FILE, users);
    return newUser;
  },

  // Leads Database Layer
  getLeads: () => {
    return db.readData(LEADS_FILE).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  getLeadById: (id) => {
    const leads = db.getLeads();
    return leads.find(l => l.id === id);
  },
  createLead: (leadData) => {
    const leads = db.getLeads();
    const newLead = {
      id: uuidv4(),
      name: leadData.name,
      email: leadData.email,
      phone: leadData.phone || '',
      company: leadData.company || '',
      source: leadData.source || 'Website Form',
      status: leadData.status || 'New',
      value: Number(leadData.value) || 0,
      message: leadData.message || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    leads.push(newLead);
    db.writeData(LEADS_FILE, leads);
    return newLead;
  },
  updateLead: (id, updateData) => {
    const leads = db.getLeads();
    const index = leads.findIndex(l => l.id === id);
    if (index === -1) return null;

    leads[index] = {
      ...leads[index],
      ...updateData,
      id, // ensure ID is never changed
      updatedAt: new Date().toISOString()
    };
    db.writeData(LEADS_FILE, leads);
    return leads[index];
  },
  deleteLead: (id) => {
    const leads = db.getLeads();
    const filteredLeads = leads.filter(l => l.id !== id);
    db.writeData(LEADS_FILE, filteredLeads);

    // Also delete notes linked to this lead
    const notes = db.getNotes();
    const filteredNotes = notes.filter(n => n.leadId !== id);
    db.writeData(NOTES_FILE, filteredNotes);
    return true;
  },

  // Notes Database Layer
  getNotes: () => {
    return db.readData(NOTES_FILE);
  },
  getNotesByLeadId: (leadId) => {
    const notes = db.getNotes();
    return notes
      .filter(n => n.leadId === leadId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  createNote: (leadId, content) => {
    const notes = db.getNotes();
    const newNote = {
      id: uuidv4(),
      leadId,
      content,
      createdAt: new Date().toISOString()
    };
    notes.push(newNote);
    db.writeData(NOTES_FILE, notes);
    return newNote;
  }
};

// Initialize DB immediately on load
initDb();

module.exports = db;
