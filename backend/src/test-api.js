const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Helper to make requests without external dependencies (using native fetch in Node 18+)
async function makeRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Request failed [${response.status}]: ${data.message || response.statusText}`);
  }
  return data;
}

async function runTests() {
  console.log('🚀 Starting Mini CRM Backend API Verification Tests...');
  let testLeadId = null;
  let adminToken = null;

  try {
    // 1. Submit public contact form lead
    console.log('\n📝 Test 1: Submitting public lead via Contact Form...');
    const formPayload = {
      name: 'Test Automation Lead',
      email: 'test-auto@example.com',
      phone: '+1 555-999-8888',
      company: 'AutoTests Inc.',
      source: 'Website Form',
      value: 5000,
      message: 'Hello, this is a message from the automated testing script!'
    };
    
    const createdLead = await makeRequest('/api/leads', {
      method: 'POST',
      body: JSON.stringify(formPayload)
    });
    
    console.log(`✅ Lead created successfully. ID: ${createdLead.id}`);
    testLeadId = createdLead.id;
    if (createdLead.status !== 'New') throw new Error('Expected new lead status to be "New"');

    // 2. Login as admin
    console.log('\n🔑 Test 2: Logging in as Admin...');
    const loginPayload = {
      email: 'admin@minicrm.com',
      password: 'admin123'
    };
    
    const loginResult = await makeRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginPayload)
    });
    
    console.log('✅ Admin login successful. Token received.');
    adminToken = loginResult.token;

    // 3. Verify admin credentials via /me
    console.log('\n👤 Test 3: Verifying active token via /me...');
    const meResult = await makeRequest('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    console.log(`✅ Token valid. Logged in as: ${meResult.name}`);

    // 4. Fetch all leads as admin
    console.log('\n📋 Test 4: Fetching leads list as admin...');
    const leads = await makeRequest('/api/leads', {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    console.log(`✅ Successfully fetched leads. Total leads count: ${leads.length}`);
    const found = leads.find(l => l.id === testLeadId);
    if (!found) throw new Error('Could not find the newly created lead in the admin list!');
    console.log('✅ Newly created lead is present in the admin leads list.');

    // 5. Update lead status to Contacted
    console.log('\n⚡ Test 5: Dragging/Updating lead status to "Contacted"...');
    const updateResult = await makeRequest(`/api/leads/${testLeadId}`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Contacted' })
    });
    
    console.log(`✅ Lead status updated. New status: ${updateResult.status}`);
    if (updateResult.status !== 'Contacted') throw new Error('Expected updated status to be "Contacted"');

    // 6. Log a call / note on the lead
    console.log('\n📓 Test 6: Logging a note on the lead...');
    const notePayload = { content: 'Left voicemail for lead follow-up. Setting call back.' };
    const noteResult = await makeRequest(`/api/leads/${testLeadId}/notes`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${adminToken}` },
      body: JSON.stringify(notePayload)
    });
    
    console.log(`✅ Note logged successfully. Note content: "${noteResult.content}"`);

    // 7. Verify lead details with notes list
    console.log('\n🔍 Test 7: Retrieving lead details + notes list...');
    const detailsResult = await makeRequest(`/api/leads/${testLeadId}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    console.log(`✅ Retrieved details. Notes count: ${detailsResult.notes.length}`);
    if (detailsResult.notes.length !== 1) throw new Error('Expected lead to have exactly 1 note');
    if (detailsResult.notes[0].content !== notePayload.content) throw new Error('Note content mismatch');

    // 8. Clean up / delete lead
    console.log('\n🧹 Test 8: Deleting the test lead...');
    const deleteResult = await makeRequest(`/api/leads/${testLeadId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    console.log(`✅ Delete response: ${JSON.stringify(deleteResult)}`);

    console.log('\n🎉 ALL BACKEND API VERIFICATION TESTS COMPLETED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error(`\n❌ TEST FAILS: ${err.message}`);
    process.exit(1);
  }
}

// Small timeout to give the server a moment to spin up if triggered together
setTimeout(runTests, 1000);
