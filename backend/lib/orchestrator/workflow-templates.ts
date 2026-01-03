/**
 * Workflow Templates
 * Pre-defined workflow structures for common learning scenarios
 */

export interface WorkflowTemplate {
  name: string;
  description: string;
  nodes: Array<{
    type: string;
    order: number;
    config?: Record<string, any>;
  }>;
  estimatedWeeks: number;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
}

/**
 * Standard full learning workflow
 */
export const STANDARD_WORKFLOW: WorkflowTemplate = {
  name: 'Standard Learning Path',
  description: 'Complete learning workflow with all nodes',
  nodes: [
    {
      type: 'roadmap',
      order: 1,
      config: {
        generate_subtopics: true,
        min_subtopics: 10,
      },
    },
    {
      type: 'tutor',
      order: 2,
      config: {
        mode: 'teaching',
        subtopics_per_session: 1,
        min_interactions: 3,
      },
    },
    {
      type: 'practice',
      order: 3,
      config: {
        trigger_after_subtopics: 3,
        questions_per_session: 10,
        difficulty_adaptive: true,
      },
    },
    {
      type: 'evaluator',
      order: 4,
      config: {
        pass_threshold: 70,
        detailed_feedback: true,
      },
    },
    {
      type: 'mistake_analysis',
      order: 5,
      config: {
        trigger_on_fail: true,
        loop_to_tutor: true,
        max_retries: 3,
      },
    },
  ],
  estimatedWeeks: 8,
  difficultyLevel: 'intermediate',
};

/**
 * Quick learning workflow (no practice, just learning)
 */
export const QUICK_LEARNING_WORKFLOW: WorkflowTemplate = {
  name: 'Quick Learning',
  description: 'Fast-paced learning without extensive practice',
  nodes: [
    {
      type: 'roadmap',
      order: 1,
      config: {
        generate_subtopics: true,
        min_subtopics: 5,
      },
    },
    {
      type: 'tutor',
      order: 2,
      config: {
        mode: 'teaching',
        subtopics_per_session: 1,
        min_interactions: 2,
      },
    },
  ],
  estimatedWeeks: 2,
  difficultyLevel: 'beginner',
};

/**
 * Practice-focused workflow (assumes prior knowledge)
 */
export const PRACTICE_FOCUSED_WORKFLOW: WorkflowTemplate = {
  name: 'Practice Focused',
  description: 'Heavy on practice and evaluation, minimal teaching',
  nodes: [
    {
      type: 'roadmap',
      order: 1,
      config: {
        generate_subtopics: true,
        min_subtopics: 8,
      },
    },
    {
      type: 'tutor',
      order: 2,
      config: {
        mode: 'review',
        subtopics_per_session: 2,
        min_interactions: 1,
      },
    },
    {
      type: 'practice',
      order: 3,
      config: {
        trigger_after_subtopics: 2,
        questions_per_session: 15,
        difficulty_adaptive: true,
      },
    },
    {
      type: 'evaluator',
      order: 4,
      config: {
        pass_threshold: 80,
        detailed_feedback: true,
      },
    },
    {
      type: 'mistake_analysis',
      order: 5,
      config: {
        trigger_on_fail: true,
        loop_to_tutor: true,
        max_retries: 2,
      },
    },
  ],
  estimatedWeeks: 4,
  difficultyLevel: 'advanced',
};

/**
 * Beginner-friendly workflow (more support, slower pace)
 */
export const BEGINNER_WORKFLOW: WorkflowTemplate = {
  name: 'Beginner Friendly',
  description: 'Extra support and slower pace for beginners',
  nodes: [
    {
      type: 'roadmap',
      order: 1,
      config: {
        generate_subtopics: true,
        min_subtopics: 15,
        include_prerequisites: true,
      },
    },
    {
      type: 'tutor',
      order: 2,
      config: {
        mode: 'teaching',
        subtopics_per_session: 1,
        min_interactions: 5,
        socratic_method: true,
      },
    },
    {
      type: 'practice',
      order: 3,
      config: {
        trigger_after_subtopics: 5,
        questions_per_session: 5,
        difficulty_adaptive: true,
        start_easy: true,
      },
    },
    {
      type: 'evaluator',
      order: 4,
      config: {
        pass_threshold: 60,
        detailed_feedback: true,
        encouragement: true,
      },
    },
    {
      type: 'mistake_analysis',
      order: 5,
      config: {
        trigger_on_fail: true,
        loop_to_tutor: true,
        max_retries: 5,
        gentle_remediation: true,
      },
    },
  ],
  estimatedWeeks: 12,
  difficultyLevel: 'beginner',
};

/**
 * Get template by name
 */
export function getTemplate(name: string): WorkflowTemplate | null {
  const templates: Record<string, WorkflowTemplate> = {
    standard: STANDARD_WORKFLOW,
    quick: QUICK_LEARNING_WORKFLOW,
    practice: PRACTICE_FOCUSED_WORKFLOW,
    beginner: BEGINNER_WORKFLOW,
  };

  return templates[name.toLowerCase()] || null;
}

/**
 * Get template based on user preferences
 */
export function getTemplateForUser(preferences: {
  pace?: string;
  preferred_difficulty?: string;
  learning_style?: string;
}): WorkflowTemplate {
  // Beginner or slow pace → Beginner workflow
  if (
    preferences.preferred_difficulty === 'beginner' ||
    preferences.pace === 'slow'
  ) {
    return BEGINNER_WORKFLOW;
  }

  // Advanced difficulty or fast pace → Practice-focused
  if (
    preferences.preferred_difficulty === 'advanced' ||
    preferences.pace === 'fast'
  ) {
    return PRACTICE_FOCUSED_WORKFLOW;
  }

  // Default to standard workflow
  return STANDARD_WORKFLOW;
}

/**
 * List all available templates
 */
export function listTemplates(): Array<{
  name: string;
  description: string;
  estimatedWeeks: number;
  difficultyLevel: string;
}> {
  return [
    STANDARD_WORKFLOW,
    QUICK_LEARNING_WORKFLOW,
    PRACTICE_FOCUSED_WORKFLOW,
    BEGINNER_WORKFLOW,
  ].map((t) => ({
    name: t.name,
    description: t.description,
    estimatedWeeks: t.estimatedWeeks,
    difficultyLevel: t.difficultyLevel,
  }));
}
