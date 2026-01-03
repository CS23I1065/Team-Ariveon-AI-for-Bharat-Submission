/**
 * User-related type definitions
 */

/**
 * User entity (from database)
 */
export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  learning_preferences: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * User with parsed learning preferences
 */
export interface UserWithParsed extends Omit<User, 'learning_preferences'> {
  learning_preferences: LearningPreferences | null;
}

/**
 * User without sensitive data (for API responses)
 */
export interface UserPublic {
  id: string;
  email: string;
  name: string;
  learning_preferences: LearningPreferences | null;
  created_at: string;
  updated_at: string;
}

/**
 * Learning preferences structure
 */
export interface LearningPreferences {
  learning_style?: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  pace?: 'slow' | 'medium' | 'fast';
  preferred_difficulty?: 'beginner' | 'intermediate' | 'advanced';
  interests?: string[];
  goals?: string[];
  available_time_per_week?: number; // hours
  preferred_session_duration?: number; // minutes
  notification_preferences?: {
    email: boolean;
    push: boolean;
    daily_reminder: boolean;
  };
  accessibility_needs?: {
    screen_reader: boolean;
    high_contrast: boolean;
    large_text: boolean;
  };
}

/**
 * User registration input
 */
export interface RegisterUserInput {
  email: string;
  password: string;
  name: string;
  learning_preferences?: LearningPreferences;
}

/**
 * User login input
 */
export interface LoginUserInput {
  email: string;
  password: string;
}

/**
 * User profile update input
 */
export interface UpdateUserInput {
  name?: string;
  learning_preferences?: Partial<LearningPreferences>;
}

/**
 * JWT payload
 */
export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * Auth response
 */
export interface AuthResponse {
  user: UserPublic;
  token: string;
  expiresAt: string;
}

/**
 * User statistics
 */
export interface UserStats {
  user_id: string;
  total_workflows: number;
  completed_workflows: number;
  in_progress_workflows: number;
  total_time_spent_hours: number;
  average_confidence_score: number;
  total_subtopics_completed: number;
  current_streak_days: number;
  total_learning_days: number;
  last_activity: string;
}

/**
 * User progress summary
 */
export interface UserProgressSummary {
  user_id: string;
  total_topics_completed: number;
  total_subtopics_completed: number;
  average_confidence_score: number;
  strongest_areas: string[];
  areas_for_improvement: string[];
  learning_velocity: number; // subtopics per week
  consistency_score: number; // 0-100
}

/**
 * Request with authenticated user
 */
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}
