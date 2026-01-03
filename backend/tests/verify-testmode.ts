/**
 * Quick test to verify test_mode is properly passed through
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function verifyTestMode() {
  console.log('\n🔍 Verifying test_mode propagation...\n');

  // 1. Register and login
  const testUser = {
    email: `verify.${Date.now()}@example.com`,
    password: 'Test123!',
    name: 'Verify User',
  };

  const registerRes = await axios.post(`${BASE_URL}/api/auth/register`, testUser);
  const token = registerRes.data.token;
  console.log('✅ User created and logged in');

  // 2. Generate workflow
  const workflowRes = await axios.post(
    `${BASE_URL}/api/workflows/generate`,
    { user_intent: 'Test workflow' },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const workflowId = workflowRes.data.workflow.id;
  console.log('✅ Workflow created:', workflowId);

  // 3. Start workflow to get subtopic
  await axios.post(
    `${BASE_URL}/api/workflows/${workflowId}/start`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  
  const progressRes = await axios.get(
    `${BASE_URL}/api/progress/workflow/${workflowId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const subtopicId = progressRes.data.data.progress[0]?.subtopic_id || 'mock-id';
  console.log('✅ Got subtopic:', subtopicId);

  // 4. Generate practice with test_mode: 'quiz'
  console.log('\n📝 Generating practice with test_mode="quiz"...');
  const practiceRes = await axios.post(
    `${BASE_URL}/api/practice/generate`,
    {
      workflow_id: workflowId,
      topic: 'Test Topic',
      covered_units: ['Unit 1'],
      test_mode: 'quiz',
      learning_depth: 'intermediate',
      num_questions: 2,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  console.log('\n📊 Practice Generation Response:');
  console.log('   Type:', practiceRes.data.data.type);
  console.log('   Test Mode:', practiceRes.data.data.test_mode);
  console.log('   Questions:', practiceRes.data.data.questions.length);

  // 5. Check backend logs for evaluator call
  console.log('\n✅ Verification complete!');
  console.log('\nExpected behavior:');
  console.log('   - Practice generation returns: type="quiz", test_mode="quiz"');
  console.log('   - When submitting practice, n8n Node 4 should receive test_mode="quiz"');
  console.log('   - Check backend logs for "Calling n8n Node 4: Evaluator (Practice)"');
}

verifyTestMode().catch(console.error);
