/**
 * Remediation Workflow Manager
 * Handles remediation workflow creation and management when students struggle
 */

import { v4 as uuidv4 } from 'uuid';
import { db } from '../../database/db';
import { WorkflowManager } from './workflow-manager';
import { n8nClient } from '../n8n/webhook-client';
import logger from '../../utils/logger';

export interface RemediationContext {
  userId: string;
  workflowId: string;
  subtopicId: string;
  mistakeAnalysis: {
    recurring_mistakes: Array<{
      mistake_type: string;
      frequency: number;
      affected_concepts: string[];
    }>;
    root_causes: string[];
    recommended_actions: Array<{
      action_type: string;
      description: string;
      priority: string;
    }>;
  };
  currentScore: number;
  attemptNumber: number;
}

export interface RemediationPlan {
  shouldRemediate: boolean;
  strategy: 'reteach' | 'practice_more' | 'tutor_session' | 'concept_review';
  targetSubtopics: string[];
  revisitPreviousConcepts: boolean;
  customInstructions: string;
}

export class RemediationWorkflowManager {
  /**
   * Analyze if remediation is needed and create plan
   */
  static async createRemediationPlan(context: RemediationContext): Promise<RemediationPlan> {
    logger.info('Creating remediation plan', {
      userId: context.userId,
      subtopicId: context.subtopicId,
      score: context.currentScore,
    });

    // Get subtopic details
    const subtopic = db
      .prepare('SELECT * FROM subtopics WHERE id = ?')
      .get(context.subtopicId) as any;

    if (!subtopic) {
      throw new Error('Subtopic not found');
    }

    // Determine remediation strategy based on score and mistake patterns
    let strategy: RemediationPlan['strategy'] = 'practice_more';
    let revisitPreviousConcepts = false;
    const targetSubtopics: string[] = [context.subtopicId];

    // Analyze mistake types
    const hasConceptualMistakes = context.mistakeAnalysis.recurring_mistakes.some(
      (m) => m.mistake_type === 'conceptual' || m.mistake_type === 'knowledge_gap'
    );

    const hasManyMistakes =
      context.mistakeAnalysis.recurring_mistakes.reduce((sum, m) => sum + m.frequency, 0) >= 3;

    if (context.currentScore < 40) {
      // Severe struggling - need to reteach
      strategy = 'reteach';
      revisitPreviousConcepts = hasConceptualMistakes;
    } else if (context.currentScore < 70) {
      if (hasConceptualMistakes) {
        strategy = 'concept_review';
        revisitPreviousConcepts = true;
      } else if (hasManyMistakes) {
        strategy = 'tutor_session';
      } else {
        strategy = 'practice_more';
      }
    }

    // If we need to revisit previous concepts, find them
    if (revisitPreviousConcepts) {
      // Get previous subtopics in the same parent topic
      const previousSubtopics = db
        .prepare(
          `SELECT id FROM subtopics
           WHERE workflow_id = ? AND parent_topic = ? AND order_index < ?
           ORDER BY order_index DESC
           LIMIT 2`
        )
        .all(context.workflowId, subtopic.parent_topic, subtopic.order_index) as any[];

      targetSubtopics.unshift(...previousSubtopics.map((s) => s.id));
    }

    // Generate custom instructions based on mistake analysis
    const customInstructions = this.generateCustomInstructions(
      context.mistakeAnalysis,
      strategy,
      subtopic
    );

    const plan: RemediationPlan = {
      shouldRemediate: context.currentScore < 70,
      strategy,
      targetSubtopics,
      revisitPreviousConcepts,
      customInstructions,
    };

    logger.info('Remediation plan created', {
      userId: context.userId,
      strategy: plan.strategy,
      targetSubtopicsCount: plan.targetSubtopics.length,
    });

    return plan;
  }

  /**
   * Generate custom teaching instructions based on mistakes
   */
  private static generateCustomInstructions(
    mistakeAnalysis: RemediationContext['mistakeAnalysis'],
    strategy: RemediationPlan['strategy'],
    subtopic: any
  ): string {
    const instructions: string[] = [];

    // Add strategy-specific instructions
    if (strategy === 'reteach') {
      instructions.push(
        'The student is struggling significantly with this concept. Please reteach from fundamentals.'
      );
    } else if (strategy === 'concept_review') {
      instructions.push(
        'The student has conceptual gaps. Focus on clarifying core concepts before moving forward.'
      );
    } else if (strategy === 'tutor_session') {
      instructions.push(
        'The student needs interactive guidance. Use Socratic method to help them discover the correct understanding.'
      );
    } else {
      instructions.push(
        'The student needs more practice. Provide additional examples and exercises.'
      );
    }

    // Add mistake-specific instructions
    if (mistakeAnalysis.recurring_mistakes.length > 0) {
      instructions.push('\nSpecific areas to focus on:');
      mistakeAnalysis.recurring_mistakes.forEach((mistake) => {
        instructions.push(`- ${mistake.mistake_type}: ${mistake.affected_concepts.join(', ')}`);
      });
    }

    // Add root cause awareness
    if (mistakeAnalysis.root_causes.length > 0) {
      instructions.push('\nIdentified issues:');
      mistakeAnalysis.root_causes.forEach((cause) => {
        instructions.push(`- ${cause}`);
      });
    }

    // Add recommended actions
    const highPriorityActions = mistakeAnalysis.recommended_actions.filter(
      (a) => a.priority === 'high'
    );
    if (highPriorityActions.length > 0) {
      instructions.push('\nRecommended teaching approach:');
      highPriorityActions.forEach((action) => {
        instructions.push(`- ${action.description}`);
      });
    }

    return instructions.join('\n');
  }

  /**
   * Execute remediation workflow
   * This loops back to tutor with enhanced context
   */
  static async executeRemediation(
    userId: string,
    workflowId: string,
    plan: RemediationPlan
  ): Promise<{ sessionId: string; prompt: string }> {
    logger.info('Executing remediation workflow', {
      userId,
      workflowId,
      strategy: plan.strategy,
    });

    // Get user profile
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

    const learningPreferences = user?.learning_preferences
      ? JSON.parse(user.learning_preferences)
      : {};

    // Get subtopics to remediate
    const subtopics = db
      .prepare(
        `SELECT * FROM subtopics WHERE id IN (${plan.targetSubtopics.map(() => '?').join(',')}) ORDER BY order_index`
      )
      .all(...plan.targetSubtopics) as any[];

    // Create a new tutor session for remediation
    const sessionId = uuidv4();
    const currentSubtopic = subtopics[subtopics.length - 1]; // Focus on the latest subtopic

    // Generate tutor prompt with remediation context
    const tutorPromptResult = await n8nClient.generateTutorPrompt({
      user_profile: {
        name: user?.name || 'Learner',
        level: learningPreferences.level || 'beginner',
        learning_style: 'guided', // Force guided for remediation
        urgency: 'high', // Remediation is high priority
      },
      current_lesson: {
        topic: currentSubtopic.title,
        outcome: `Remediate understanding through ${plan.strategy.replace('_', ' ')}`,
        roadmap_step: currentSubtopic.order_index,
      },
      mistake_context: [
        {
          id: 1,
          mistake_type: 'knowledge_gap',
          revision_focus: plan.customInstructions,
        },
      ],
    });

    // Create tutor session
    const sessionData = {
      conversation_history: [
        {
          role: 'system',
          content: `REMEDIATION SESSION\n\n${plan.customInstructions}\n\n${tutorPromptResult.prompt}`,
        },
      ],
      prompt: tutorPromptResult.prompt,
    };

    db.prepare(
      `INSERT INTO tutor_sessions (
        id, user_id, workflow_id, subtopic_id,
        session_data, status,
        understanding_level, started_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
    ).run(
      sessionId,
      userId,
      workflowId,
      currentSubtopic.id,
      JSON.stringify(sessionData),
      'active',
      0 // Reset understanding level for remediation
    );

    // Update progress status to 'in_progress' for remediation
    db.prepare(
      `UPDATE progress
       SET status = 'in_progress',
           confidence_score = CASE
             WHEN confidence_score > 30 THEN confidence_score - 20
             ELSE 10
           END,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ? AND subtopic_id = ?`
    ).run(userId, currentSubtopic.id);

    logger.info('Remediation session created', {
      userId,
      sessionId,
      subtopicId: currentSubtopic.id,
      strategy: plan.strategy,
    });

    return {
      sessionId,
      prompt: tutorPromptResult.prompt,
    };
  }

  /**
   * Check if student is ready to retry practice after remediation
   */
  static async checkRemediationReadiness(
    userId: string,
    subtopicId: string
  ): Promise<{
    isReady: boolean;
    messagesReviewed: number;
    confidenceLevel: number;
    recommendation: string;
  }> {
    // Get latest tutor session
    const session = db
      .prepare(
        `SELECT * FROM tutor_sessions
         WHERE user_id = ? AND subtopic_id = ?
         ORDER BY created_at DESC
         LIMIT 1`
      )
      .get(userId, subtopicId) as any;

    if (!session) {
      return {
        isReady: false,
        messagesReviewed: 0,
        confidenceLevel: 0,
        recommendation: 'No tutor session found. Please start a remediation session first.',
      };
    }

    const sessionData = session.session_data
      ? JSON.parse(session.session_data)
      : { conversation_history: [] };
    const conversationHistory = sessionData.conversation_history || [];
    const messagesReviewed = conversationHistory.filter((m: any) => m.role === 'user').length;

    // Get current progress
    const progress = db
      .prepare('SELECT * FROM progress WHERE user_id = ? AND subtopic_id = ?')
      .get(userId, subtopicId) as any;

    const confidenceLevel = progress?.confidence_score || 0;

    // Student is ready if they've engaged enough and confidence improved
    const isReady = messagesReviewed >= 3 && confidenceLevel >= 50;

    let recommendation: string;
    if (isReady) {
      recommendation =
        'You seem ready to try practice again. Your understanding has improved!';
    } else if (messagesReviewed < 3) {
      recommendation = `Continue the tutoring session. ${3 - messagesReviewed} more interactions recommended.`;
    } else {
      recommendation =
        'Keep working with the tutor to build confidence before retrying practice.';
    }

    return {
      isReady,
      messagesReviewed,
      confidenceLevel,
      recommendation,
    };
  }
}
