/**
 * Progress Routes
 * Endpoints for tracking and managing learning progress
 */

import express, { Request } from 'express';
import { db } from '../database/mock-db';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

const router = express.Router();

/**
 * GET /api/progress/workflow/:workflow_id
 * Get overall progress for a workflow
 */
router.get('/workflow/:workflow_id', async (req: Request, res, next) => {
  try {
    const { workflow_id } = req.params;

    // Get workflow and extract user_id
    const workflow = db
      .prepare('SELECT * FROM workflows WHERE id = ?')
      .get(workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    // Get all subtopics for this workflow
    const subtopics = db
      .prepare('SELECT * FROM subtopics WHERE workflow_id = ? ORDER BY order_index')
      .all(workflow_id);

    // Get progress for each subtopic
    const progressRecords = db
      .prepare(
        `SELECT p.*, s.title as subtopic_title, s.parent_topic
         FROM progress p
         JOIN subtopics s ON p.subtopic_id = s.id
         WHERE p.user_id = ? AND p.workflow_id = ?
         ORDER BY s.order_index`
      )
      .all(userId, workflow_id);

    // Parse JSON fields
    const parsedProgress = progressRecords.map((record: any) => ({
      ...record,
      metadata: record.metadata ? JSON.parse(record.metadata) : {},
    }));

    // Calculate overall statistics
    const totalSubtopics = subtopics.length;
    const completedSubtopics = parsedProgress.filter((p: any) => p.status === 'completed').length;
    const inProgressSubtopics = parsedProgress.filter((p: any) => p.status === 'in_progress').length;
    const strugglingSubtopics = parsedProgress.filter((p: any) => p.status === 'struggling').length;

    const averageConfidence =
      parsedProgress.length > 0
        ? parsedProgress.reduce((sum: number, p: any) => sum + p.confidence_score, 0) /
        parsedProgress.length
        : 0;

    const totalTimeSpent = parsedProgress.reduce(
      (sum: number, p: any) => sum + (p.time_spent_seconds || 0),
      0
    );

    const completionPercentage = totalSubtopics > 0 ? (completedSubtopics / totalSubtopics) * 100 : 0;

    res.json({
      success: true,
      data: {
        workflow_id,
        progress: parsedProgress,
        statistics: {
          total_subtopics: totalSubtopics,
          completed: completedSubtopics,
          in_progress: inProgressSubtopics,
          struggling: strugglingSubtopics,
          not_started: totalSubtopics - parsedProgress.length,
          completion_percentage: Math.round(completionPercentage),
          average_confidence: Math.round(averageConfidence),
          total_time_spent_seconds: totalTimeSpent,
          total_time_spent_hours: Math.round((totalTimeSpent / 3600) * 10) / 10,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/progress/subtopic/:subtopic_id
 * Get detailed progress for a specific subtopic
 */
router.get('/subtopic/:subtopic_id', async (req: Request, res, next) => {
  try {
    const { subtopic_id } = req.params;

    // Get subtopic and workflow to extract user_id
    const subtopic = db
      .prepare('SELECT workflow_id FROM subtopics WHERE id = ?')
      .get(subtopic_id) as any;

    if (!subtopic) {
      throw new AppError('Subtopic not found', 404);
    }

    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(subtopic.workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    // Get progress record (or create if it doesn't exist)
    let progress = db
      .prepare(
        `SELECT p.*, s.title, s.description, s.parent_topic, s.learning_objectives, s.order_index,
                s.estimated_duration_minutes, w.user_intent
         FROM progress p
         JOIN subtopics s ON p.subtopic_id = s.id
         JOIN workflows w ON p.workflow_id = w.id
         WHERE p.user_id = ? AND p.subtopic_id = ?`
      )
      .get(userId, subtopic_id);

    // If no progress record exists, create one
    if (!progress) {
      const { v4: uuidv4 } = require('uuid');
      const progressId = uuidv4();
      
      db.prepare(
        `INSERT INTO progress (id, user_id, workflow_id, subtopic_id, status, confidence_score, time_spent_seconds)
         VALUES (?, ?, ?, ?, 'not_started', 0, 0)`
      ).run(progressId, userId, subtopic.workflow_id, subtopic_id);

      progress = db
        .prepare(
          `SELECT p.*, s.title, s.description, s.parent_topic, s.learning_objectives, s.order_index,
                  s.estimated_duration_minutes, w.user_intent
           FROM progress p
           JOIN subtopics s ON p.subtopic_id = s.id
           JOIN workflows w ON p.workflow_id = w.id
           WHERE p.user_id = ? AND p.subtopic_id = ?`
        )
        .get(userId, subtopic_id);
    }

    // Parse JSON fields
    const parsedProgress: any = progress ? {
      ...progress,
      learning_objectives: (progress as any).learning_objectives
        ? JSON.parse((progress as any).learning_objectives)
        : [],
      metadata: (progress as any).metadata ? JSON.parse((progress as any).metadata) : {},
    } : null;

    if (!parsedProgress) {
      throw new AppError('Progress record not found', 404);
    }

    // Get related data
    const tutorSessions = db
      .prepare(
        `SELECT id, status, understanding_level, started_at, ended_at
         FROM tutor_sessions
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC`
      )
      .all(userId, subtopic_id);

    const practiceAttempts = db
      .prepare(
        `SELECT COUNT(*) as total, 
                SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct,
                AVG(score) as avg_score
         FROM practice_attempts
         WHERE user_id = ? AND subtopic_id = ?`
      )
      .get(userId, subtopic_id);

    const latestEvaluation = db
      .prepare(
        `SELECT score, feedback, strengths, weaknesses, suggestions
         FROM evaluations
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(userId, subtopic_id);

    const latestMistakeAnalysis = db
      .prepare(
        `SELECT recurring_mistakes, root_causes, recommended_actions
         FROM mistake_analyses
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(userId, subtopic_id);

    res.json({
      success: true,
      data: {
        progress: parsedProgress,
        tutor_sessions: tutorSessions,
        practice_statistics: practiceAttempts,
        latest_evaluation: latestEvaluation
          ? {
            ...latestEvaluation,
            strengths: (latestEvaluation as any).strengths ? JSON.parse((latestEvaluation as any).strengths) : [],
            weaknesses: (latestEvaluation as any).weaknesses ? JSON.parse((latestEvaluation as any).weaknesses) : [],
            suggestions: (latestEvaluation as any).suggestions ? JSON.parse((latestEvaluation as any).suggestions) : [],
          }
          : null,
        latest_mistake_analysis: latestMistakeAnalysis
          ? {
            recurring_mistakes: (latestMistakeAnalysis as any).recurring_mistakes
              ? JSON.parse((latestMistakeAnalysis as any).recurring_mistakes)
              : [],
            root_causes: (latestMistakeAnalysis as any).root_causes
              ? JSON.parse((latestMistakeAnalysis as any).root_causes)
              : [],
            recommended_actions: (latestMistakeAnalysis as any).recommended_actions
              ? JSON.parse((latestMistakeAnalysis as any).recommended_actions)
              : [],
          }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/progress/subtopic/:subtopic_id
 * Update progress for a subtopic
 */
router.put('/subtopic/:subtopic_id', async (req: Request, res, next) => {
  try {
    const { subtopic_id } = req.params;
    const { status, confidence_score, time_spent_seconds } = req.body;

    // Get user_id from subtopic -> workflow
    const subtopic = db
      .prepare('SELECT workflow_id FROM subtopics WHERE id = ?')
      .get(subtopic_id) as any;

    if (!subtopic) {
      throw new AppError('Subtopic not found', 404);
    }

    const workflow = db
      .prepare('SELECT user_id FROM workflows WHERE id = ?')
      .get(subtopic.workflow_id) as any;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const userId = workflow.user_id;

    // Get existing progress
    const existing = db
      .prepare('SELECT * FROM progress WHERE user_id = ? AND subtopic_id = ?')
      .get(userId, subtopic_id);

    if (!existing) {
      throw new AppError('Progress record not found', 404);
    }

    // Build update query
    const updates: string[] = [];
    const values: any[] = [];

    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (confidence_score !== undefined) {
      updates.push('confidence_score = ?');
      values.push(confidence_score);
    }

    if (time_spent_seconds !== undefined) {
      updates.push('time_spent_seconds = time_spent_seconds + ?');
      values.push(time_spent_seconds);
    }

    if (status === 'completed') {
      updates.push('completed_at = CURRENT_TIMESTAMP');
    }

    updates.push('last_accessed_at = CURRENT_TIMESTAMP');
    updates.push('updated_at = CURRENT_TIMESTAMP');

    values.push(userId, subtopic_id);

    db.prepare(`UPDATE progress SET ${updates.join(', ')} WHERE user_id = ? AND subtopic_id = ?`).run(
      ...values
    );

    logger.info('Progress updated', {
      userId,
      subtopicId: subtopic_id,
      status,
      confidenceScore: confidence_score,
    });

    // Get updated progress
    const updated = db
      .prepare('SELECT * FROM progress WHERE user_id = ? AND subtopic_id = ?')
      .get(userId, subtopic_id);

    res.json({
      success: true,
      data: {
        ...(updated as any),
        metadata: (updated as any).metadata ? JSON.parse((updated as any).metadata) : {},
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/progress/summary
 * Get summary of all workflows progress for current user
 */
router.get('/summary', async (req: Request, res, next) => {
  try {
    const userId = (req.query.user_id as string) || (req.body.user_id as string) || 'demo-user';

    // Get all workflows
    const workflows = db
      .prepare('SELECT * FROM workflows WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId);

    const summary = workflows.map((workflow: any) => {
      // Get subtopics count
      const subtopicsCount = db
        .prepare('SELECT COUNT(*) as count FROM subtopics WHERE workflow_id = ?')
        .get(workflow.id) as { count: number };

      // Get progress stats
      const progressStats = db
        .prepare(
          `SELECT 
            COUNT(*) as total_progress,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
            SUM(CASE WHEN status = 'struggling' THEN 1 ELSE 0 END) as struggling,
            AVG(confidence_score) as avg_confidence,
            SUM(time_spent_seconds) as total_time
           FROM progress
           WHERE user_id = ? AND workflow_id = ?`
        )
        .get(userId, workflow.id) as any;

      const completionPercentage =
        subtopicsCount.count > 0
          ? ((progressStats.completed || 0) / subtopicsCount.count) * 100
          : 0;

      return {
        workflow_id: workflow.id,
        user_intent: workflow.user_intent,
        status: workflow.status,
        total_subtopics: subtopicsCount.count,
        completed: progressStats.completed || 0,
        in_progress: progressStats.in_progress || 0,
        struggling: progressStats.struggling || 0,
        completion_percentage: Math.round(completionPercentage),
        average_confidence: Math.round(progressStats.avg_confidence || 0),
        total_time_hours: Math.round(((progressStats.total_time || 0) / 3600) * 10) / 10,
        created_at: workflow.created_at,
      };
    });

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
