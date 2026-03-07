/**
 * Tutor Routes
 * Endpoints for tutor session management and interactions
 */

import express, { Request, Response } from 'express';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import { validate, idParamSchema } from '../middleware/validation.middleware';
import { n8nClient } from '../lib/n8n/webhook-client';
import { db } from '../database/mock-db';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';
import { getAgent } from '../lib/agent-setup';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

const router = express.Router();

/**
 * Create tutor session
 * POST /api/tutor/session
 */
router.post(
  '/session',
  asyncHandler(async (req: Request, res: Response) => {
    const {
      workflow_id,
      subtopic_id,
      user_profile,
      current_lesson,
      mistake_context,
    } = req.body;

    // Extract user_id from workflow or subtopic
    let userId: string;
    
    if (workflow_id) {
      const workflow = db
        .prepare('SELECT user_id FROM workflows WHERE id = ?')
        .get(workflow_id) as any;

      if (!workflow) {
        throw new AppError('Workflow not found', 404);
      }
      userId = workflow.user_id;
    } else if (subtopic_id) {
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
      userId = workflow.user_id;
    } else {
      throw new AppError('Either workflow_id or subtopic_id is required', 400);
    }

    // Get user info for profile (optional - use defaults if not found)
    const user = db
      .prepare('SELECT name, learning_preferences FROM users WHERE id = ?')
      .get(userId) as any;

    const learningPrefs = user?.learning_preferences
      ? JSON.parse(user.learning_preferences)
      : {};

    // Generate tutor prompt using n8n
    const promptResult = await n8nClient.generateTutorPrompt({
      user_profile: user_profile || {
        name: user?.name || 'Learner',
        level: learningPrefs.preferred_difficulty || 'intermediate',
        learning_style: learningPrefs.learning_style === 'visual' ? 'guided' : 'direct',
        urgency: 'medium',
      },
      current_lesson,
      mistake_context: mistake_context || [],
    });

    // Check if an active session already exists for this subtopic
    if (subtopic_id) {
      const existingSession = db
        .prepare('SELECT * FROM tutor_sessions WHERE user_id = ? AND subtopic_id = ?')
        .get(userId, subtopic_id) as any;

      if (existingSession) {
        const sessionData = existingSession.session_data
          ? JSON.parse(existingSession.session_data)
          : {};

        let history = sessionData.conversation_history || [];

        // If history is empty, trigger the initial greeting now
        if (history.length === 0) {
          try {
            const agent = await getAgent();
            // Add a timeout of 10 seconds
            const startResponse = await Promise.race([
              agent.processMessage(
                "Hi",
                existingSession.id,
                sessionData.prompt,
                []
              ),
              new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error('Greeting generation timed out')), 10000)
              )
            ]);

            history.push({
              role: 'assistant',
              content: startResponse.content,
              timestamp: new Date().toISOString()
            });

            // Save the new greeting to the existing session
            sessionData.conversation_history = history;
            db.prepare(`
              UPDATE tutor_sessions 
              SET session_data = ?, updated_at = CURRENT_TIMESTAMP
              WHERE id = ?
            `).run(JSON.stringify(sessionData), existingSession.id);

          } catch (error: any) {
            logger.error('Failed to generate greeting for resumed session', { error: error.message });
            // Fallback
            history.push({
              role: 'assistant',
              content: "Hello! I'm ready to help you learn. What would you like to start with?",
              timestamp: new Date().toISOString()
            });
          }
        }

        logger.info('Resuming existing tutor session', {
          sessionId: existingSession.id,
          userId,
          subtopicId: subtopic_id,
        });

        return res.status(200).json({
          message: 'Session resumed',
          sessionId: existingSession.id,
          prompt: sessionData.prompt,
          conversation_history: history
        });
      }
    }

    // Create tutor session in database
    const sessionId = uuidv4();

    // Generate initial greeting from agent
    let initialHistory: any[] = [];
    try {
      const agent = await getAgent();
      // Send "Hi" to trigger the tutor's introduction based on the system prompt
      // Add a timeout of 10 seconds to avoid keeping the user waiting too long
      const startResponse = await Promise.race([
        agent.processMessage(
          "Hi",
          sessionId,
          promptResult.prompt,
          []
        ),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Greeting generation timed out')), 10000)
        )
      ]);

      initialHistory.push({
        role: 'assistant',
        content: startResponse.content,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      logger.error('Failed to generate initial tutor greeting', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      // Fallback if agent fails
      initialHistory.push({
        role: 'assistant',
        content: "Hello! I'm ready to help you learn. What would you like to start with?",
        timestamp: new Date().toISOString()
      });
    }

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
        conversation_history: initialHistory,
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
      conversation_history: initialHistory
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
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id || req.query.user_id || req.params.user_id;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User ID is required', 400);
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
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id || req.query.user_id || req.params.user_id;
    const { id } = req.params;
    const { message, role } = req.body;

    if (!userId) {
      throw new AppError('User ID is required', 400);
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

    // Add user message to conversation history
    sessionData.conversation_history = sessionData.conversation_history || [];

    // Convert history for LangChain
    const history = sessionData.conversation_history.map((msg: any) =>
      msg.role === 'user' ? new HumanMessage(msg.content) : new AIMessage(msg.content)
    );

    try {
      // Get agent instance
      const agent = await getAgent();

      // Process message with agent
      const response = await agent.processMessage(
        message,
        id,
        sessionData.prompt, // Use session-specific prompt
        history
      );

      // Add user message to history
      sessionData.conversation_history.push({
        role: role || 'user',
        content: message,
        timestamp: new Date().toISOString(),
      });

      // Add AI response to history
      sessionData.conversation_history.push({
        role: 'assistant',
        content: response.content,
        timestamp: response.timestamp.toISOString(),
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
    } catch (error: any) {
      logger.error('Agent processing failed', { error: error.message });
      throw new AppError('Failed to process message with AI agent', 500);
    }
  })
);

/**
 * Complete subtopic and check for next node trigger
 * POST /api/tutor/session/:id/complete-subtopic
 */
router.post(
  '/session/:id/complete-subtopic',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id || req.query.user_id || req.params.user_id;
    const { id } = req.params;
    const { confidence_score } = req.body;

    if (!userId) {
      throw new AppError('User ID is required', 400);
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
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.body.user_id || req.query.user_id || req.params.user_id;

    if (!userId) {
      throw new AppError('User ID is required', 400);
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
