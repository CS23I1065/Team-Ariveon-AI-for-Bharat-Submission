/**
 * Remediation Routes
 * Endpoints for managing remediation workflows
 */

import express, { Request } from 'express';
import { db } from '../database/db';
import { RemediationWorkflowManager } from '../lib/workflow/remediation-manager';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

const router = express.Router();

/**
 * POST /api/remediation/check-readiness/:subtopic_id
 * Check if student is ready to retry practice after remediation
 */
router.post('/check-readiness/:subtopic_id', async (req: Request, res, next) => {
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

    const readiness = await RemediationWorkflowManager.checkRemediationReadiness(
      userId,
      subtopic_id
    );

    logger.info('Remediation readiness checked', {
      userId,
      subtopicId: subtopic_id,
      isReady: readiness.isReady,
    });

    res.json({
      success: true,
      data: readiness,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/remediation/retry-practice/:subtopic_id
 * Retry practice after remediation
 */
router.post('/retry-practice/:subtopic_id', async (req: Request, res, next) => {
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

    // Check if ready
    const readiness = await RemediationWorkflowManager.checkRemediationReadiness(
      userId,
      subtopic_id
    );

    if (!readiness.isReady) {
      throw new AppError(
        `Not ready to retry practice yet. ${readiness.recommendation}`,
        400
      );
    }

    // Update progress status to indicate ready for retry
    db.prepare(
      `UPDATE progress
       SET status = 'in_progress',
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ? AND subtopic_id = ?`
    ).run(userId, subtopic_id);

    logger.info('Practice retry authorized', {
      userId,
      subtopicId: subtopic_id,
      confidenceLevel: readiness.confidenceLevel,
    });

    res.json({
      success: true,
      data: {
        message: 'Ready to retry practice',
        confidence_level: readiness.confidenceLevel,
        messages_reviewed: readiness.messagesReviewed,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/remediation/history/:subtopic_id
 * Get remediation history for a subtopic
 */
router.get('/history/:subtopic_id', async (req: Request, res, next) => {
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

    // Get all mistake analyses
    const mistakeAnalyses = db
      .prepare(
        `SELECT * FROM mistake_analyses
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    // Get remediation sessions (tutor sessions created for remediation)
    const remediationSessions = db
      .prepare(
        `SELECT * FROM tutor_sessions
         WHERE user_id = ? AND subtopic_id = ?
         AND system_prompt LIKE '%REMEDIATION%'
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    // Get practice attempts timeline
    const practiceTimeline = db
      .prepare(
        `SELECT
           attempt_number,
           COUNT(*) as questions_count,
           AVG(score) as avg_score,
           SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
           MIN(created_at) as attempted_at
         FROM practice_attempts
         WHERE user_id = ? AND subtopic_id = ?
         GROUP BY attempt_number
         ORDER BY attempt_number`
      )
      .all(userId, subtopic_id);

    // Parse JSON fields in mistake analyses
    const parsedAnalyses = mistakeAnalyses.map((analysis: any) => ({
      ...analysis,
      recurring_mistakes: analysis.recurring_mistakes
        ? JSON.parse(analysis.recurring_mistakes)
        : [],
      root_causes: analysis.root_causes ? JSON.parse(analysis.root_causes) : [],
      recommended_actions: analysis.recommended_actions
        ? JSON.parse(analysis.recommended_actions)
        : [],
    }));

    res.json({
      success: true,
      data: {
        mistake_analyses: parsedAnalyses,
        remediation_sessions: remediationSessions.map((session: any) => ({
          id: session.id,
          status: session.status,
          understanding_level: session.understanding_level,
          started_at: session.started_at,
          ended_at: session.ended_at,
        })),
        practice_timeline: practiceTimeline,
        total_attempts: practiceTimeline.length,
        improvement_trend:
          practiceTimeline.length >= 2
            ? (practiceTimeline[practiceTimeline.length - 1] as any).avg_score -
              (practiceTimeline[0] as any).avg_score
            : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
