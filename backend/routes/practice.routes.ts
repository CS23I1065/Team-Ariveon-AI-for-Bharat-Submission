/**
 * Practice Routes
 * Endpoints for practice generation, submission, and management
 */

import express, { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database/db';
import { n8nClient } from '../lib/n8n/webhook-client';
import { RemediationWorkflowManager } from '../lib/workflow/remediation-manager';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

const router = express.Router();

/**
 * POST /api/practice/generate
 * Generate practice questions for covered subtopics
 */
router.post('/generate', async (req: Request, res, next) => {
  try {
    const { workflow_id, topic, covered_units, test_mode, num_questions, learning_depth } = req.body;

    // Validate required fields
    if (!workflow_id || !topic || !covered_units || !test_mode) {
      throw new AppError('Missing required fields', 400);
    }

    // Extract user_id from workflow
    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }
    
    const userId = workflow.user_id;

    logger.info('Generating practice questions', {
      userId,
      workflowId: workflow_id,
      topic,
      numQuestions: num_questions,
    });

    // Call n8n Node 3: Practice Generator
    const result = await n8nClient.generatePractice({
      topic,
      covered_units,
      learning_depth: learning_depth || 'intermediate',
      test_mode,
      num_questions: num_questions || 5,
    });

    logger.info('Practice questions generated successfully', {
      workflowId: workflow_id,
      questionsCount: result.questions.length,
    });

    res.json({
      success: true,
      data: {
        questions: result.questions,
        type: result.type,
        test_mode: result.type, // Same as type for consistency
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/practice/submit
 * Submit practice answers for evaluation
 */
router.post('/submit', async (req: Request, res, next) => {
  try {
    const {
      workflow_id,
      subtopic_id,
      questions,
      answers,
      time_taken_seconds,
    } = req.body;

    // Validate required fields
    if (!workflow_id || !subtopic_id || !questions || !answers) {
      throw new AppError('Missing required fields', 400);
    }

    if (questions.length !== answers.length) {
      throw new AppError('Questions and answers length mismatch', 400);
    }

    // Extract user_id from workflow
    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }
    
    const userId = workflow.user_id;

    logger.info('Submitting practice answers', {
      userId,
      workflowId: workflow_id,
      subtopicId: subtopic_id,
      numQuestions: questions.length,
    });

    // Store practice attempts
    const attemptIds: string[] = [];
    const stmt = db.prepare(`
      INSERT INTO practice_attempts (
        id, user_id, workflow_id, subtopic_id,
        problem_statement, user_answer, attempt_number,
        time_taken_seconds, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    // Get current attempt number for this subtopic
    const attemptCountRow = db
      .prepare(
        `SELECT COALESCE(MAX(attempt_number), 0) as max_attempt
         FROM practice_attempts
         WHERE user_id = ? AND subtopic_id = ?`
      )
      .get(userId, subtopic_id) as { max_attempt: number };

    const attemptNumber = attemptCountRow.max_attempt + 1;

    for (let i = 0; i < questions.length; i++) {
      const attemptId = uuidv4();
      attemptIds.push(attemptId);

      const userAnswer = typeof answers[i] === 'object' && answers[i].user_answer
        ? answers[i].user_answer
        : answers[i];

      stmt.run(
        attemptId,
        userId,
        workflow_id,
        subtopic_id,
        JSON.stringify(questions[i]),
        userAnswer,
        attemptNumber,
        time_taken_seconds || 0
      );
    }

    logger.info('Practice attempts stored', {
      userId,
      attemptIds,
      attemptNumber,
    });

    // Call n8n Node 4: Evaluator
    const evaluationResult = await n8nClient.evaluatePractice({
      topic: questions[0].topic || 'General',
      test_mode: questions[0].test_mode || 'quiz',
      questions: questions.map((q: any, i: number) => ({
        question: q.question || q.problem_statement,
        user_answer: typeof answers[i] === 'object' && answers[i].user_answer ? answers[i].user_answer : answers[i],
        correct_answer: q.correct_answer || q.expected_answer,
      })),
    });

    logger.info('Practice evaluation completed', {
      userId,
      score: evaluationResult.score,
      maxScore: evaluationResult.max_score,
    });

    // Update practice attempts with scores
    const updateStmt = db.prepare(`
      UPDATE practice_attempts
      SET score = ?, is_correct = ?, feedback = ?, expected_answer = ?
      WHERE id = ?
    `);

    evaluationResult.results.forEach((result: any, index: number) => {
      updateStmt.run(
        result.score,
        result.is_correct ? 1 : 0,
        result.feedback,
        result.correct_answer || '',
        attemptIds[index]
      );
    });

    // Store evaluation record
    const evaluationId = uuidv4();
    db.prepare(`
      INSERT INTO evaluations (
        id, practice_attempt_id, user_id, workflow_id, subtopic_id,
        score, feedback, strengths, weaknesses, suggestions,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      evaluationId,
      attemptIds[0], // Link to first attempt
      userId,
      workflow_id,
      subtopic_id,
      evaluationResult.score,
      evaluationResult.overall_feedback || '',
      JSON.stringify(evaluationResult.strengths || []),
      JSON.stringify(evaluationResult.weaknesses || []),
      JSON.stringify(evaluationResult.suggestions || [])
    );

    // Update progress based on score
    const scorePercentage = (evaluationResult.score / evaluationResult.max_score) * 100;
    const confidenceScore = Math.min(100, Math.floor(scorePercentage));

    db.prepare(`
      UPDATE progress
      SET confidence_score = ?,
          status = CASE
            WHEN ? >= 70 THEN 'completed'
            WHEN ? >= 40 THEN 'in_progress'
            ELSE 'struggling'
          END,
          updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND subtopic_id = ?
    `).run(confidenceScore, scorePercentage, scorePercentage, userId, subtopic_id);

    logger.info('Progress updated based on evaluation', {
      userId,
      subtopicId: subtopic_id,
      confidenceScore,
      status: scorePercentage >= 70 ? 'completed' : scorePercentage >= 40 ? 'in_progress' : 'struggling',
    });

    // Check if mistake analysis is needed (score < 70%)
    let mistakeAnalysis = null;
    let remediationPlan = null;
    let remediationSession = null;

    if (scorePercentage < 70) {
      logger.info('Triggering mistake analysis', {
        userId,
        subtopicId: subtopic_id,
        score: scorePercentage,
      });

      mistakeAnalysis = await n8nClient.analyzeMistakes({
        topic: questions[0].topic || 'General',
        questions: evaluationResult.results.map((r: any, i: number) => ({
          id: i + 1,
          type: 'multiple_choice',
          question: questions[i].question || questions[i].problem_statement,
          correct_option: 0,
        })),
        user_answers: answers.map((ans: any, i: number) => ({
          id: i + 1,
          answer: ans,
        })),
      });

      // Store mistake analysis
      const analysisId = uuidv4();
      db.prepare(`
        INSERT INTO mistake_analyses (
          id, evaluation_id, user_id, workflow_id, subtopic_id,
          recurring_mistakes, root_causes, recommended_actions,
          confidence_adjustment, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).run(
        analysisId,
        evaluationId,
        userId,
        workflow_id,
        subtopic_id,
        JSON.stringify(mistakeAnalysis.analysis || []),
        JSON.stringify([]),
        JSON.stringify([]),
        0
      );

      logger.info('Mistake analysis stored', {
        userId,
        analysisId,
        mistakesCount: mistakeAnalysis.analysis?.length || 0,
      });

      // Create remediation plan
      remediationPlan = await RemediationWorkflowManager.createRemediationPlan({
        userId,
        workflowId: workflow_id,
        subtopicId: subtopic_id,
        mistakeAnalysis: {
          recurring_mistakes: mistakeAnalysis.analysis?.map(a => ({
            mistake_type: a.mistake_type,
            frequency: 1,
            affected_concepts: [a.revision_focus],
          })) || [],
          root_causes: mistakeAnalysis.analysis?.map(a => a.diagnosis) || [],
          recommended_actions: mistakeAnalysis.analysis?.map(a => ({
            action_type: 'review',
            description: a.revision_focus,
            priority: 'high',
          })) || [],
        },
        currentScore: scorePercentage,
        attemptNumber: attemptNumber,
      });

      logger.info('Remediation plan created', {
        userId,
        strategy: remediationPlan.strategy,
        shouldRemediate: remediationPlan.shouldRemediate,
      });

      // If remediation is needed, create a remediation session
      if (remediationPlan.shouldRemediate) {
        remediationSession = await RemediationWorkflowManager.executeRemediation(
          userId,
          workflow_id,
          remediationPlan
        );

        logger.info('Remediation session created', {
          userId,
          sessionId: remediationSession.sessionId,
        });
      }
    }

    res.json({
      success: true,
      data: {
        evaluation_id: evaluationId,
        score: evaluationResult.score,
        max_score: evaluationResult.max_score,
        percentage: scorePercentage,
        results: evaluationResult.results,
        overall_feedback: evaluationResult.overall_feedback,
        strengths: evaluationResult.strengths,
        weaknesses: evaluationResult.weaknesses,
        suggestions: evaluationResult.suggestions,
        mistake_analysis: mistakeAnalysis,
        remediation_plan: remediationPlan,
        remediation_session: remediationSession,
        needs_remediation: scorePercentage < 70,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/practice/attempts/:subtopic_id
 * Get practice attempts for a subtopic
 */
router.get('/attempts/:subtopic_id', async (req: Request, res, next) => {
  try {
    const { subtopic_id } = req.params;

    // Get workflow_id from subtopic
    const subtopic = db
      .prepare('SELECT workflow_id FROM subtopics WHERE id = ?')
      .get(subtopic_id) as any;

    if (!subtopic) {
      throw new AppError('Subtopic not found', 404);
    }

    // Get user_id from workflow
    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(subtopic.workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    const attempts = db
      .prepare(
        `SELECT * FROM practice_attempts
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    // Parse JSON fields
    const parsedAttempts = attempts.map((attempt: any) => ({
      ...attempt,
      problem_statement: attempt.problem_statement ? JSON.parse(attempt.problem_statement) : null,
      is_correct: Boolean(attempt.is_correct),
    }));

    res.json({
      success: true,
      data: parsedAttempts,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/practice/evaluations/:subtopic_id
 * Get evaluations for a subtopic
 */
router.get('/evaluations/:subtopic_id', async (req: Request, res, next) => {
  try {
    const { subtopic_id } = req.params;

    // Get workflow_id from subtopic
    const subtopic = db
      .prepare('SELECT workflow_id FROM subtopics WHERE id = ?')
      .get(subtopic_id) as any;

    if (!subtopic) {
      throw new AppError('Subtopic not found', 404);
    }

    // Get user_id from workflow
    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(subtopic.workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    const evaluations = db
      .prepare(
        `SELECT * FROM evaluations
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    // Parse JSON fields
    const parsedEvaluations = evaluations.map((evaluation: any) => ({
      ...evaluation,
      strengths: evaluation.strengths ? JSON.parse(evaluation.strengths) : [],
      weaknesses: evaluation.weaknesses ? JSON.parse(evaluation.weaknesses) : [],
      suggestions: evaluation.suggestions ? JSON.parse(evaluation.suggestions) : [],
    }));

    res.json({
      success: true,
      data: parsedEvaluations,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/practice/mistakes/:subtopic_id
 * Get mistake analyses for a subtopic
 */
router.get('/mistakes/:subtopic_id', async (req: Request, res, next) => {
  try {
    const { subtopic_id } = req.params;

    // Get workflow_id from subtopic
    const subtopic = db
      .prepare('SELECT workflow_id FROM subtopics WHERE id = ?')
      .get(subtopic_id) as any;

    if (!subtopic) {
      throw new AppError('Subtopic not found', 404);
    }

    // Get user_id from workflow
    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(subtopic.workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    const analyses = db
      .prepare(
        `SELECT * FROM mistake_analyses
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    // Parse JSON fields
    const parsedAnalyses = analyses.map((analysis: any) => ({
      ...analysis,
      recurring_mistakes: analysis.recurring_mistakes ? JSON.parse(analysis.recurring_mistakes) : [],
      root_causes: analysis.root_causes ? JSON.parse(analysis.root_causes) : [],
      recommended_actions: analysis.recommended_actions ? JSON.parse(analysis.recommended_actions) : [],
    }));

    res.json({
      success: true,
      data: parsedAnalyses,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
