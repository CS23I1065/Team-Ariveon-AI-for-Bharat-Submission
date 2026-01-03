/**
 * Tutor Routes
 * Endpoints for tutor session management and interactions
 */

import express, { Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import { validate, idParamSchema } from '../middleware/validation.middleware';
import { n8nClient } from '../lib/n8n/webhook-client';
import { db } from '../database/db';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

const router = express.Router();

// All tutor routes require authentication
router.use(authMiddleware);

/**
 * Create tutor session
 * POST /api/tutor/session
 */
router.post(
  '/session',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const {
      workflow_id,
      subtopic_id,
      user_profile,
      current_lesson,
      mistake_context,
    } = req.body;

    // Validate workflow ownership
    if (workflow_id) {
      const workflow = db
        .prepare('SELECT user_id FROM workflows WHERE id = ?')
        .get(workflow_id) as any;

      if (!workflow || workflow.user_id !== userId) {
        throw new AppError('Unauthorized access to workflow', 403);
      }
    }

    // Get user info for profile
    const user = db
      .prepare('SELECT name, learning_preferences FROM users WHERE id = ?')
      .get(userId) as any;

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const learningPrefs = user.learning_preferences
      ? JSON.parse(user.learning_preferences)
      : {};

    // Generate tutor prompt using n8n
    const promptResult = await n8nClient.generateTutorPrompt({
      user_profile: user_profile || {
        name: user.name,
        level: learningPrefs.preferred_difficulty || 'intermediate',
        learning_style: learningPrefs.learning_style === 'visual' ? 'guided' : 'direct',
        urgency: 'medium',
      },
      current_lesson,
      mistake_context: mistake_context || [],
    });

    // Create tutor session in database
    const sessionId = uuidv4();
    db.prepare(`
      INSERT INTO tutor_sessions (id, user_id, workflow_id, subtopic_id, session_data, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).run(
      sessionId,
      userId,
      workflow_id || null,
      subtopic_id || null,
      JSON.stringify({
        prompt: promptResult.prompt,
        lesson: current_lesson,
        profile: user_profile,
        conversation_history: [],
      })
    );

    logger.info('Tutor session created', {
      sessionId,
      userId,
      workflowId: workflow_id,
      subtopicId: subtopic_id,
    });

    res.status(201).json({
      message: 'Tutor session created',
      sessionId,
      prompt: promptResult.prompt,
    });
  })
);

/**
 * Get tutor session
 * GET /api/tutor/session/:id
 */
router.get(
  '/session/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const session = db
      .prepare('SELECT * FROM tutor_sessions WHERE id = ?')
      .get(id) as any;

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.user_id !== userId) {
      throw new AppError('Unauthorized access to session', 403);
    }

    const sessionData = session.session_data
      ? JSON.parse(session.session_data)
      : {};

    res.json({
      session: {
        id: session.id,
        workflow_id: session.workflow_id,
        subtopic_id: session.subtopic_id,
        created_at: session.created_at,
        updated_at: session.updated_at,
        ...sessionData,
      },
    });
  })
);

/**
 * Update tutor session (add message to conversation)
 * PUT /api/tutor/session/:id
 */
router.put(
  '/session/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { message, role } = req.body;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const session = db
      .prepare('SELECT * FROM tutor_sessions WHERE id = ?')
      .get(id) as any;

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.user_id !== userId) {
      throw new AppError('Unauthorized access to session', 403);
    }

    const sessionData = session.session_data
      ? JSON.parse(session.session_data)
      : { conversation_history: [] };

    // Add message to conversation history
    sessionData.conversation_history = sessionData.conversation_history || [];
    sessionData.conversation_history.push({
      role: role || 'user',
      content: message,
      timestamp: new Date().toISOString(),
    });

    // Update session
    db.prepare(`
      UPDATE tutor_sessions 
      SET session_data = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(JSON.stringify(sessionData), id);

    res.json({
      message: 'Session updated',
      conversation_history: sessionData.conversation_history,
    });
  })
);

/**
 * Complete subtopic and check for next node trigger
 * POST /api/tutor/session/:id/complete-subtopic
 */
router.post(
  '/session/:id/complete-subtopic',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { confidence_score } = req.body;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const session = db
      .prepare('SELECT * FROM tutor_sessions WHERE id = ?')
      .get(id) as any;

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.user_id !== userId) {
      throw new AppError('Unauthorized access to session', 403);
    }

    if (!session.subtopic_id) {
      throw new AppError('No subtopic associated with this session', 400);
    }

    // Update progress for this subtopic
    db.prepare(`
      UPDATE progress 
      SET status = 'completed',
          confidence_score = ?,
          completed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND subtopic_id = ?
    `).run(confidence_score || 80, userId, session.subtopic_id);

    // Check if we should trigger next node (practice)
    const completedCount = db
      .prepare(
        `SELECT COUNT(*) as count FROM progress 
         WHERE workflow_id = ? AND user_id = ? AND status = 'completed'`
      )
      .get(session.workflow_id, userId) as any;

    const shouldTriggerPractice = completedCount.count >= 3;

    logger.info('Subtopic completed', {
      sessionId: id,
      userId,
      subtopicId: session.subtopic_id,
      completedCount: completedCount.count,
      shouldTriggerPractice,
    });

    res.json({
      message: 'Subtopic completed',
      subtopic_id: session.subtopic_id,
      completed_subtopics: completedCount.count,
      trigger_next_node: shouldTriggerPractice,
      next_action: shouldTriggerPractice ? 'practice' : 'continue_learning',
    });
  })
);

/**
 * Get user's tutor sessions
 * GET /api/tutor/sessions
 */
router.get(
  '/sessions',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const sessions = db
      .prepare(
        `SELECT id, workflow_id, subtopic_id, created_at, updated_at 
         FROM tutor_sessions 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`
      )
      .all(userId, limit, offset) as any[];

    res.json({
      sessions,
      limit,
      offset,
    });
  })
);

export default router;
