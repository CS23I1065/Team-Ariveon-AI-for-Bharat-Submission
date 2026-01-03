/**
 * N8n Webhook Integration Tests
 * Tests all n8n webhook endpoints to verify connectivity and response formats
 */

import { n8nClient } from '../lib/n8n/webhook-client';
import logger from '../utils/logger';

async function testRoadmapGenerator() {
  console.log('\n=== Testing Node 1: Roadmap Generator ===');
  try {
    const result = await n8nClient.generateRoadmap({
      topic: 'TypeScript Basics',
      level: 'beginner',
      duration: 4,
    });

    console.log('✅ Roadmap Generator Test Passed');
    console.log(`   - Weeks generated: ${result.roadmap.length}`);
    console.log(`   - First week: ${result.roadmap[0]?.title}`);
    return true;
  } catch (error: any) {
    console.error('❌ Roadmap Generator Test Failed:', error.message);
    return false;
  }
}

async function testTutorPromptGenerator() {
  console.log('\n=== Testing Node 2.0: Tutor Prompt Generator ===');
  try {
    const result = await n8nClient.generateTutorPrompt({
      user_profile: {
        name: 'Test Student',
        level: 'beginner',
        learning_style: 'guided',
        urgency: 'medium',
      },
      current_lesson: {
        topic: 'Variables and Data Types',
        outcome: 'Understand primitive data types in TypeScript',
        roadmap_step: 1,
      },
      mistake_context: [],
    });

    console.log('✅ Tutor Prompt Generator Test Passed');
    //console.log(`   - Prompt length: ${result.prompt.length} characters`);
    return true;
  } catch (error: any) {
    console.error('❌ Tutor Prompt Generator Test Failed:', error.message);
    return false;
  }
}

async function testPracticeGenerator() {
  console.log('\n=== Testing Node 3: Practice Generator ===');
  try {
    const result = await n8nClient.generatePractice({
      topic: 'TypeScript Basics',
      covered_units: ['Variables', 'Data Types'],
      learning_depth: 'basic',
      test_mode: 'quiz',
      num_questions: 3,
    });

    console.log('✅ Practice Generator Test Passed');
    console.log(`   - Questions generated: ${result.questions.length}`);
    console.log(`   - Type: ${result.type}`);
    return true;
  } catch (error: any) {
    console.error('❌ Practice Generator Test Failed:', error.message);
    return false;
  }
}

async function testEvaluator() {
  console.log('\n=== Testing Node 4: Evaluator ===');
  try {
    const result = await n8nClient.evaluateAnswers({
      topic: 'TypeScript Basics',
      covered_units: ['Variables'],
      learning_depth: 'basic',
      test_mode: 'quiz',
      questions: [
        {
          id: 1,
          question: 'What keyword is used to declare a constant in TypeScript?',
          options: ['var', 'let', 'const', 'define'],
          correct_option: 2,
        },
      ],
      user_answers: [
        {
          id: 1,
          answer: 2,
        },
      ],
    });

    console.log('✅ Evaluator Test Passed');
    console.log(`   - Score: ${result.score}/${result.max_score}`);
    console.log(`   - Results: ${result.results.length}`);
    return true;
  } catch (error: any) {
    console.error('❌ Evaluator Test Failed:', error.message);
    return false;
  }
}

async function testMistakeAnalysis() {
  console.log('\n=== Testing Node 5: Mistake Analysis ===');
  try {
    const result = await n8nClient.analyzeMistakes({
      topic: 'TypeScript Basics',
      questions: [
        {
          id: 1,
          type: 'mcq',
          question: 'What is the type of null in TypeScript?',
          options: ['null', 'undefined', 'object', 'any'],
          correct_option: 0,
        },
      ],
      user_answers: [
        {
          id: 1,
          answer: 2,
        },
      ],
    });

    console.log('✅ Mistake Analysis Test Passed');
    console.log(`   - Mistakes analyzed: ${result.analysis.length}`);
    if (result.analysis.length > 0) {
      console.log(`   - First mistake type: ${result.analysis[0].mistake_type}`);
    }
    return true;
  } catch (error: any) {
    console.error('❌ Mistake Analysis Test Failed:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   N8n Webhook Integration Test Suite                  ║');
  console.log('╚════════════════════════════════════════════════════════╝');

  const results = {
    roadmap: false,
    tutorPrompt: false,
    practice: false,
    evaluator: false,
    mistakeAnalysis: false,
  };

  results.roadmap = await testRoadmapGenerator();
  await new Promise((resolve) => setTimeout(resolve, 1000));

  results.tutorPrompt = await testTutorPromptGenerator();
  await new Promise((resolve) => setTimeout(resolve, 1000));

  results.practice = await testPracticeGenerator();
  await new Promise((resolve) => setTimeout(resolve, 1000));

  results.evaluator = await testEvaluator();
  await new Promise((resolve) => setTimeout(resolve, 1000));

  results.mistakeAnalysis = await testMistakeAnalysis();

  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║   Test Summary                                         ║');
  console.log('╚════════════════════════════════════════════════════════╝');

  const passed = Object.values(results).filter((r) => r).length;
  const total = Object.keys(results).length;

  console.log(`\n   Total Tests: ${total}`);
  console.log(`   Passed: ${passed}`);
  console.log(`   Failed: ${total - passed}`);
  console.log(`   Success Rate: ${((passed / total) * 100).toFixed(1)}%\n`);

  if (passed === total) {
    console.log('   🎉 All tests passed! N8n integration is working correctly.\n');
  } else {
    console.log('   ⚠️  Some tests failed. Please check n8n workflow configuration.\n');
  }

  process.exit(passed === total ? 0 : 1);
}

// Run tests
runAllTests().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});
