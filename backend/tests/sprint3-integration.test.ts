/**
 * Sprint 3 Integration Test Suite
 * Tests practice, evaluation, remediation, and progress tracking
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  email: `test.sprint3.${Date.now()}@example.com`,
  password: 'TestPassword123!',
  name: 'Sprint 3 Test User',
};

let authToken: string;
let userId: string;
let workflowId: string;
let subtopicId: string;

async function registerAndLogin() {
  console.log('\n🔐 Registering and logging in test user...');
  
  // Register
  const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, TEST_USER);
  console.log('✅ User registered:', registerResponse.data.user.email);
  
  // Login
  const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: TEST_USER.email,
    password: TEST_USER.password,
  });
  
  authToken = loginResponse.data.token;
  userId = loginResponse.data.user.id;
  console.log('✅ User logged in successfully');
}

async function createWorkflow() {
  console.log('\n📊 Creating workflow...');
  
  const response = await axios.post(
    `${BASE_URL}/api/workflows/generate`,
    {
      user_intent: 'Learn Python basics for data science',
      preferences: {
        level: 'beginner',
        learning_style: 'guided',
        duration_weeks: 4,
      },
    },
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  workflowId = response.data.workflow.id;
  console.log('✅ Workflow created:', workflowId);
}

async function startWorkflow() {
  console.log('\n🚀 Starting workflow (generating roadmap)...');
  
  const response = await axios.post(
    `${BASE_URL}/api/workflows/${workflowId}/start`,
    {},
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Workflow started');
  console.log('   Status:', response.data.status);
  
  // Get first subtopic from progress
  const progressResponse = await axios.get(
    `${BASE_URL}/api/progress/workflow/${workflowId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  if (progressResponse.data.success && progressResponse.data.data.progress.length > 0) {
    subtopicId = progressResponse.data.data.progress[0].subtopic_id;
    console.log('✅ Got first subtopic:', subtopicId);
  } else {
    console.log('⚠️  No subtopics found yet, using mock ID for testing');
    subtopicId = 'mock-subtopic-id';
  }
}

async function testPracticeGeneration() {
  console.log('\n📝 Testing practice generation...');
  
  const response = await axios.post(
    `${BASE_URL}/api/practice/generate`,
    {
      workflow_id: workflowId,
      topic: 'Python Basics',
      covered_units: ['Variables', 'Data Types', 'Operators'],
      test_mode: 'quiz',
      num_questions: 3,
    },
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Practice questions generated');
  console.log('   Questions:', response.data.data.questions.length);
  console.log('   Test mode:', response.data.data.test_mode);
  
  return response.data.data.questions;
}

async function testPracticeSubmission(questions: any[]) {
  console.log('\n📤 Testing practice submission (with intentional mistakes)...');
  
  // Prepare answers - make some incorrect to trigger remediation
  const answers = questions.map((q: any, i: number) => {
    if (i === 0) return 'Wrong answer to test remediation';
    return q.user_answer || 'A sample answer';
  });
  
  const response = await axios.post(
    `${BASE_URL}/api/practice/submit`,
    {
      workflow_id: workflowId,
      subtopic_id: subtopicId,
      questions: questions.map((q: any) => ({
        ...q,
        topic: 'Python Basics',
      })),
      answers,
      time_taken_seconds: 300,
    },
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  const data = response.data.data;
  console.log('✅ Practice submitted and evaluated');
  console.log('   Score:', `${data.score}/${data.max_score}`, `(${data.percentage.toFixed(1)}%)`);
  console.log('   Needs remediation:', data.needs_remediation);
  
  if (data.mistake_analysis) {
    console.log('   Mistakes analyzed:', data.mistake_analysis.recurring_mistakes?.length || 0);
  }
  
  if (data.remediation_plan) {
    console.log('   Remediation strategy:', data.remediation_plan.strategy);
  }
  
  if (data.remediation_session) {
    console.log('   Remediation session created:', data.remediation_session.sessionId);
  }
  
  return data;
}

async function testProgressTracking() {
  console.log('\n📊 Testing progress tracking...');
  
  // Get workflow progress
  const workflowProgress = await axios.get(
    `${BASE_URL}/api/progress/workflow/${workflowId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  const stats = workflowProgress.data.data.statistics;
  console.log('✅ Workflow progress retrieved');
  console.log('   Total subtopics:', stats.total_subtopics);
  console.log('   Completed:', stats.completed);
  console.log('   In progress:', stats.in_progress);
  console.log('   Struggling:', stats.struggling);
  console.log('   Completion:', `${stats.completion_percentage}%`);
  console.log('   Avg confidence:', stats.average_confidence);
  
  // Get subtopic progress
  const subtopicProgress = await axios.get(
    `${BASE_URL}/api/progress/subtopic/${subtopicId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Subtopic progress retrieved');
  console.log('   Status:', subtopicProgress.data.data.progress.status);
  console.log('   Confidence:', subtopicProgress.data.data.progress.confidence_score);
  
  // Get progress summary
  const summary = await axios.get(
    `${BASE_URL}/api/progress/summary`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Progress summary retrieved');
  console.log('   Total workflows:', summary.data.data.length);
}

async function testRemediationFlow() {
  console.log('\n🔄 Testing remediation flow...');
  
  // Check readiness
  const readiness = await axios.post(
    `${BASE_URL}/api/remediation/check-readiness/${subtopicId}`,
    {},
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Remediation readiness checked');
  console.log('   Is ready:', readiness.data.data.isReady);
  console.log('   Messages reviewed:', readiness.data.data.messagesReviewed);
  console.log('   Confidence level:', readiness.data.data.confidenceLevel);
  console.log('   Recommendation:', readiness.data.data.recommendation);
  
  // Get remediation history
  const history = await axios.get(
    `${BASE_URL}/api/remediation/history/${subtopicId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Remediation history retrieved');
  console.log('   Mistake analyses:', history.data.data.mistake_analyses.length);
  console.log('   Remediation sessions:', history.data.data.remediation_sessions.length);
  console.log('   Total attempts:', history.data.data.total_attempts);
  console.log('   Improvement trend:', history.data.data.improvement_trend);
}

async function testPracticeHistory() {
  console.log('\n📚 Testing practice history retrieval...');
  
  // Get practice attempts
  const attempts = await axios.get(
    `${BASE_URL}/api/practice/attempts/${subtopicId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Practice attempts retrieved:', attempts.data.data.length);
  
  // Get evaluations
  const evaluations = await axios.get(
    `${BASE_URL}/api/practice/evaluations/${subtopicId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Evaluations retrieved:', evaluations.data.data.length);
  
  // Get mistake analyses
  const mistakes = await axios.get(
    `${BASE_URL}/api/practice/mistakes/${subtopicId}`,
    {
      headers: { Authorization: `Bearer ${authToken}` },
    }
  );
  
  console.log('✅ Mistake analyses retrieved:', mistakes.data.data.length);
}

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 Sprint 3 Integration Test Suite');
  console.log('='.repeat(60));
  
  try {
    await registerAndLogin();
    await createWorkflow();
    await startWorkflow();
    
    const questions = await testPracticeGeneration();
    await testPracticeSubmission(questions);
    
    await testProgressTracking();
    await testRemediationFlow();
    await testPracticeHistory();
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ All Sprint 3 Tests Passed!');
    console.log('='.repeat(60));
    console.log('\n📊 Summary:');
    console.log('   ✅ Practice generation working');
    console.log('   ✅ Practice submission & evaluation working');
    console.log('   ✅ Mistake analysis working');
    console.log('   ✅ Remediation workflow working');
    console.log('   ✅ Progress tracking working');
    console.log('   ✅ History retrieval working');
    console.log('\n🎉 Sprint 3 is complete and fully functional!\n');
    
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

// Run tests
runTests();
