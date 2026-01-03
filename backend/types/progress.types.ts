/**
 * Progress tracking type definitions
 */

/**
 * Progress status
 */
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed' | 'struggling';

/**
 * Progress entity (from database)
 */
export interface Progress {
  id: string;
  user_id: string;
  workflow_id: string;
  subtopic_id: string;
  status: ProgressStatus;
  confidence_score: number;
  time_spent_seconds: number;
  last_accessed_at: string;
  completed_at: string | null;
  metadata: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Progress with parsed metadata
 */
export interface ProgressWithParsed extends Omit<Progress, 'metadata'> {
  metadata: ProgressMetadata | null;
}

/**
 * Progress metadata
 */
export interface ProgressMetadata {
  tutor_sessions_count?: number;
  practice_attempts_count?: number;
  average_practice_score?: number;
  mistakes_count?: number;
  last_practice_score?: number;
  time_distribution?: {
    tutor_time_seconds: number;
    practice_time_seconds: number;
  };
  [key: string]: any;
}

/**
 * Subtopic entity (from database)
 */
export interface Subtopic {
  id: string;
  workflow_id: string;
  title: string;
  description: string;
  order_index: number;
  parent_topic: string | null;
  learning_objectives: string | null;
  estimated_duration_minutes: number;
  metadata: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Subtopic with parsed fields
 */
export interface SubtopicWithParsed extends Omit<Subtopic, 'learning_objectives' | 'metadata'> {
  learning_objectives: string[] | null;
  metadata: SubtopicMetadata | null;
}

/**
 * Subtopic metadata
 */
export interface SubtopicMetadata {
  key_concepts?: string[];
  prerequisites?: string[];
  resources?: {
    type: string;
    title: string;
    url: string;
  }[];
  difficulty_level?: 'easy' | 'medium' | 'hard';
  [key: string]: any;
}

/**
 * Subtopic with progress
 */
export interface SubtopicWithProgress extends SubtopicWithParsed {
  progress: ProgressWithParsed | null;
}

/**
 * Update progress input
 */
export interface UpdateProgressInput {
  status?: ProgressStatus;
  confidence_score?: number;
  time_spent_seconds?: number;
  metadata?: Partial<ProgressMetadata>;
}

/**
 * Progress analytics
 */
export interface ProgressAnalytics {
  user_id: string;
  workflow_id: string;
  total_subtopics: number;
  completed_subtopics: number;
  in_progress_subtopics: number;
  not_started_subtopics: number;
  struggling_subtopics: number;
  average_confidence_score: number;
  total_time_spent_seconds: number;
  completion_percentage: number;
  estimated_completion_date: string | null;
  learning_velocity: number; // subtopics per day
}

/**
 * Confidence score breakdown
 */
export interface ConfidenceBreakdown {
  subtopic_id: string;
  subtopic_title: string;
  confidence_score: number;
  factors: {
    tutor_understanding: number; // 0-100
    practice_performance: number; // 0-100
    time_efficiency: number; // 0-100
    mistake_rate: number; // 0-100 (inverted)
  };
  recommendation: string;
}

/**
 * Learning milestone
 */
export interface LearningMilestone {
  id: string;
  user_id: string;
  milestone_type: 'subtopic_completed' | 'topic_completed' | 'workflow_completed' | 'streak_achievement';
  title: string;
  description: string;
  achieved_at: string;
  metadata: Record<string, any>;
}

/**
 * Time tracking entry
 */
export interface TimeTrackingEntry {
  subtopic_id: string;
  subtopic_title: string;
  time_spent_seconds: number;
  session_count: number;
  average_session_duration: number;
  last_accessed_at: string;
}

/**
 * Struggling subtopics report
 */
export interface StrugglingSubtopic {
  subtopic_id: string;
  subtopic_title: string;
  confidence_score: number;
  attempts_count: number;
  average_score: number;
  common_mistakes: string[];
  recommended_actions: string[];
  severity: 'low' | 'medium' | 'high';
}
