/**
 * Node Contracts - TypeScript interfaces for all node types
 * These define the input/output contracts for each node in the workflow system
 */

/**
 * Base node interface that all nodes must implement
 */
export interface BaseNodeContract<TInput, TOutput> {
  type: NodeType;
  execute(input: TInput, context: NodeContext): Promise<NodeResult<TOutput>>;
  validate(input: TInput): Promise<ValidationResult>;
}

/**
 * Node types in the system
 */
export type NodeType =
  | 'roadmap'
  | 'tutor_prompt_generator'
  | 'tutor'
  | 'practice'
  | 'evaluator'
  | 'mistake_analysis'
  | 'n8n_webhook';

/**
 * Node execution context
 */
export interface NodeContext {
  userId: string;
  workflowId: string;
  nodeId: string;
  sessionId?: string;
  subtopicId?: string;
  previousNodeOutput?: any;
  metadata?: Record<string, any>;
}

/**
 * Node execution result
 */
export interface NodeResult<T> {
  success: boolean;
  output: T;
  nextNodeType?: NodeType;
  error?: string;
  metadata?: Record<string, any>;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

/**
 * Node 1: Roadmap Generator
 * Generates a learning roadmap with topics and subtopics
 */
export interface RoadmapInput {
  user_intent: string;
  learning_goal?: string;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  time_constraint?: string; // e.g., "2 weeks", "1 month"
  prior_knowledge?: string[];
}

export interface RoadmapOutput {
  roadmap: {
    title: string;
    description: string;
    estimated_duration: string;
    topics: RoadmapTopic[];
  };
  total_topics: number;
  total_subtopics: number;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  description: string;
  order_index: number;
  subtopics: RoadmapSubtopic[];
}

export interface RoadmapSubtopic {
  id: string;
  title: string;
  description: string;
  order_index: number;
  estimated_duration_minutes: number;
  learning_objectives: string[];
}

/**
 * Node 2: Tutor Prompt Generator
 * Generates context-aware prompts for the tutor node
 */
export interface TutorPromptGeneratorInput {
  subtopic_id: string;
  subtopic_title: string;
  subtopic_description: string;
  learning_objectives: string[];
  user_learning_style?: string;
  previous_performance?: {
    confidence_score: number;
    common_mistakes: string[];
  };
}

export interface TutorPromptGeneratorOutput {
  system_prompt: string;
  initial_message: string;
  teaching_strategy: string;
  key_concepts: string[];
  examples_to_use: string[];
  assessment_criteria: string[];
}

/**
 * Node 3: Tutor Node
 * Interactive AI tutor for teaching subtopics
 */
export interface TutorInput {
  subtopic_id: string;
  user_message: string;
  conversation_history?: TutorMessage[];
  system_prompt?: string; // From Tutor Prompt Generator
  session_id?: string; // For continuing sessions
}

export interface TutorOutput {
  tutor_response: string;
  session_id: string;
  conversation_complete: boolean;
  next_action?: 'practice' | 'continue' | 'move_on';
  concepts_covered: string[];
  understanding_level?: number; // 0-100
}

export interface TutorMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

/**
 * Node 4: Practice Node
 * Generates practice problems for a subtopic
 */
export interface PracticeInput {
  subtopic_id: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  problem_type?: string; // e.g., "multiple_choice", "coding", "short_answer"
  num_problems?: number;
  previous_attempts?: {
    problem_id: string;
    score: number;
    mistakes: string[];
  }[];
}

export interface PracticeOutput {
  problems: PracticeProblem[];
  session_id: string;
  estimated_duration_minutes: number;
}

export interface PracticeProblem {
  id: string;
  type: string;
  statement: string;
  options?: string[]; // For multiple choice
  hints?: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  expected_answer?: string; // Hidden from user
  evaluation_criteria?: string[];
}

/**
 * Node 5: Evaluator Node
 * Evaluates user's practice attempts
 */
export interface EvaluatorInput {
  problem_id: string;
  subtopic_id: string;
  problem_statement: string;
  user_answer: string;
  expected_answer?: string;
  evaluation_criteria?: string[];
}

export interface EvaluatorOutput {
  score: number; // 0-100
  is_correct: boolean;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  next_action: 'retry' | 'next_problem' | 'mistake_analysis';
}

/**
 * Node 6: Mistake Analysis Node
 * Analyzes recurring mistakes and provides targeted help
 */
export interface MistakeAnalysisInput {
  subtopic_id: string;
  user_id: string;
  recent_attempts: {
    problem_id: string;
    user_answer: string;
    score: number;
    feedback: string;
  }[];
  mistake_threshold?: number; // Number of similar mistakes to trigger analysis
}

export interface MistakeAnalysisOutput {
  analysis: {
    recurring_mistakes: RecurringMistake[];
    root_causes: string[];
    recommended_actions: RecommendedAction[];
  };
  should_revisit_tutor: boolean;
  confidence_adjustment: number; // -50 to +50
}

export interface RecurringMistake {
  mistake_type: string;
  description: string;
  frequency: number;
  examples: string[];
  severity: 'low' | 'medium' | 'high';
}

export interface RecommendedAction {
  action: 'review_concept' | 'practice_more' | 'get_help' | 'move_on';
  description: string;
  priority: number;
  target_concept?: string;
}

/**
 * Node 7: N8n Webhook Node
 * External node integration via n8n webhooks
 */
export interface N8nWebhookInput {
  webhook_url: string;
  method: 'GET' | 'POST' | 'PUT';
  headers?: Record<string, string>;
  body?: Record<string, any>;
  timeout_ms?: number;
}

export interface N8nWebhookOutput {
  status_code: number;
  response_data: any;
  execution_time_ms: number;
  success: boolean;
  error?: string;
}

/**
 * Node transition configuration
 */
export interface NodeTransition {
  from_node_type: NodeType;
  to_node_type: NodeType;
  condition?: string; // e.g., "score < 70", "conversation_complete === true"
  priority: number;
}

/**
 * Workflow node configuration
 */
export interface WorkflowNodeConfig {
  node_id: string;
  node_type: NodeType;
  order_index: number;
  config: Record<string, any>;
  transitions: NodeTransition[];
  is_skippable: boolean;
  max_retries: number;
}
