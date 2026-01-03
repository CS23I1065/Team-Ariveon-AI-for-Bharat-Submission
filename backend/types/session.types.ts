/**
 * Session-related type definitions (Tutor, Practice, Evaluation)
 */

/**
 * Session status
 */
export type SessionStatus = 'active' | 'paused' | 'completed' | 'abandoned';

/**
 * Tutor session entity (from database)
 */
export interface TutorSession {
  id: string;
  user_id: string;
  workflow_id: string;
  subtopic_id: string;
  conversation_history: string | null;
  system_prompt: string | null;
  status: SessionStatus;
  understanding_level: number | null;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Tutor session with parsed conversation
 */
export interface TutorSessionWithParsed extends Omit<TutorSession, 'conversation_history'> {
  conversation_history: ConversationMessage[] | null;
}

/**
 * Conversation message
 */
export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    tokens_used?: number;
    model?: string;
    concepts_discussed?: string[];
    [key: string]: any;
  };
}

/**
 * Create tutor session input
 */
export interface CreateTutorSessionInput {
  user_id: string;
  workflow_id: string;
  subtopic_id: string;
  system_prompt?: string;
  initial_message?: string;
}

/**
 * Tutor message input
 */
export interface TutorMessageInput {
  session_id: string;
  message: string;
  context?: Record<string, any>;
}

/**
 * Tutor response
 */
export interface TutorResponse {
  session_id: string;
  message: string;
  understanding_level: number; // 0-100
  concepts_covered: string[];
  next_action: 'continue' | 'practice' | 'complete';
  suggestions?: string[];
}

/**
 * Practice attempt entity (from database)
 */
export interface PracticeAttempt {
  id: string;
  user_id: string;
  workflow_id: string;
  subtopic_id: string;
  problem_statement: string;
  user_answer: string;
  expected_answer: string | null;
  score: number;
  is_correct: boolean;
  feedback: string | null;
  attempt_number: number;
  time_taken_seconds: number | null;
  created_at: string;
}

/**
 * Submit practice input
 */
export interface SubmitPracticeInput {
  user_id: string;
  workflow_id: string;
  subtopic_id: string;
  problem_statement: string;
  user_answer: string;
  time_taken_seconds?: number;
}

/**
 * Practice problem
 */
export interface PracticeProblem {
  id: string;
  statement: string;
  type: 'multiple_choice' | 'short_answer' | 'coding' | 'essay';
  difficulty: 'easy' | 'medium' | 'hard';
  options?: string[];
  hints?: string[];
  metadata?: {
    concepts_tested: string[];
    estimated_time_minutes: number;
    [key: string]: any;
  };
}

/**
 * Practice session summary
 */
export interface PracticeSessionSummary {
  subtopic_id: string;
  total_attempts: number;
  correct_attempts: number;
  average_score: number;
  total_time_seconds: number;
  improvement_trend: 'improving' | 'stable' | 'declining';
  last_attempt_date: string;
}

/**
 * Evaluation entity (from database)
 */
export interface Evaluation {
  id: string;
  practice_attempt_id: string;
  user_id: string;
  subtopic_id: string;
  score: number;
  feedback: string;
  strengths: string | null;
  weaknesses: string | null;
  suggestions: string | null;
  created_at: string;
}

/**
 * Evaluation with parsed arrays
 */
export interface EvaluationWithParsed extends Omit<Evaluation, 'strengths' | 'weaknesses' | 'suggestions'> {
  strengths: string[] | null;
  weaknesses: string[] | null;
  suggestions: string[] | null;
}

/**
 * Evaluation result
 */
export interface EvaluationResult {
  evaluation_id: string;
  score: number;
  is_correct: boolean;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  next_action: 'retry' | 'next_problem' | 'review' | 'move_on';
}

/**
 * Mistake analysis entity (from database)
 */
export interface MistakeAnalysis {
  id: string;
  user_id: string;
  subtopic_id: string;
  recurring_mistakes: string;
  root_causes: string;
  recommended_actions: string;
  confidence_adjustment: number;
  created_at: string;
}

/**
 * Mistake analysis with parsed fields
 */
export interface MistakeAnalysisWithParsed extends Omit<MistakeAnalysis, 'recurring_mistakes' | 'root_causes' | 'recommended_actions'> {
  recurring_mistakes: RecurringMistake[];
  root_causes: string[];
  recommended_actions: RecommendedAction[];
}

/**
 * Recurring mistake
 */
export interface RecurringMistake {
  mistake_type: string;
  description: string;
  frequency: number;
  examples: string[];
  severity: 'low' | 'medium' | 'high';
  first_occurrence: string;
  last_occurrence: string;
}

/**
 * Recommended action
 */
export interface RecommendedAction {
  action: 'review_concept' | 'practice_more' | 'get_help' | 'change_approach';
  description: string;
  priority: number;
  target_concept?: string;
  estimated_time_minutes?: number;
}

/**
 * Mistake analysis input
 */
export interface CreateMistakeAnalysisInput {
  user_id: string;
  subtopic_id: string;
  recent_attempts: {
    problem_statement: string;
    user_answer: string;
    score: number;
    feedback: string;
  }[];
}

/**
 * Session analytics
 */
export interface SessionAnalytics {
  user_id: string;
  subtopic_id: string;
  tutor_sessions: {
    total_sessions: number;
    total_time_seconds: number;
    average_understanding_level: number;
    active_sessions: number;
  };
  practice_sessions: {
    total_attempts: number;
    average_score: number;
    accuracy_rate: number;
    total_time_seconds: number;
  };
  evaluation_summary: {
    total_evaluations: number;
    average_score: number;
    common_strengths: string[];
    common_weaknesses: string[];
  };
  mistake_patterns: {
    total_mistakes: number;
    recurring_count: number;
    severity_distribution: {
      low: number;
      medium: number;
      high: number;
    };
  };
}
