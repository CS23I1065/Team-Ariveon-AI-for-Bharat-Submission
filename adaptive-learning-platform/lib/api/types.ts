// Workflow types
export interface Workflow {
  id: string
  user_id: string
  user_intent: string
  status: 'draft' | 'active' | 'completed' | 'archived'
  created_at: string
  updated_at: string
  topics: Topic[]
}

export interface Topic {
  id: string
  name: string
  description: string
  order: number
  subtopics: Subtopic[]
}

export interface Subtopic {
  id: string
  name: string
  description: string
  order: number
  estimated_time_minutes: number
}

export interface GenerateWorkflowRequest {
  user_intent: string
  user_id: string
  time_commitment_hours?: number
  level?: 'beginner' | 'intermediate' | 'advanced'
}

export interface GenerateWorkflowResponse {
  workflow: Workflow
  nodes: WorkflowNode[]
  generation: any
}

export interface SubtopicProgress {
  subtopic_id: string
  status: 'not_started' | 'in_progress' | 'completed' | 'struggling'
  confidence: number
  time_spent_seconds: number
  attempts: number
  last_accessed_at: string | null
  updated_at: string
}

export interface WorkflowProgress {
  workflow: Workflow
  progress: SubtopicProgress[]
  completion_percentage: number
  average_confidence: number
  total_time_spent_seconds: number
}

export interface WorkflowSummary {
  workflow: Workflow
  completion_percentage: number
  average_confidence: number
  total_time_spent_seconds: number
  next_subtopic?: Subtopic
}

export interface ProgressSummary {
  workflows: WorkflowSummary[]
  total_workflows: number
  overall_average_confidence: number
  total_time_spent_seconds: number
}

// Tutor types
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface TutorSession {
  id: string
  subtopic_id: string
  messages: Message[]
  status: 'active' | 'completed'
  created_at: string
  updated_at: string
  confidence_after?: number
}

export interface CreateTutorSessionRequest {
  workflow_id?: string
  subtopic_id: string
  user_profile?: any
  current_lesson?: {
    topic: string
    outcome: string
    roadmap_step: number
  }
  mistake_context?: any[]
}

export interface UpdateTutorSessionRequest {
  message: string
  role: 'user' | 'assistant'
}

// Practice types
export interface Question {
  id: string
  type: 'multiple_choice' | 'short_answer' | 'code'
  question: string
  options?: string[]
  correct_answer?: string
  explanation?: string
}

export interface GeneratePracticeRequest {
  workflow_id: string
  topic: string
  covered_units: string[]
  test_mode: 'adaptive' | 'standard' | 'comprehensive'
  num_questions?: number
  learning_depth?: 'beginner' | 'intermediate' | 'advanced'
}

export interface GeneratePracticeResponse {
  session_id: string
  questions: Question[]
}

export interface Answer {
  question_id: string
  user_answer: string
}

export interface SubmitPracticeRequest {
  workflow_id: string
  subtopic_id: string
  questions: Question[]
  answers: Answer[]
  time_taken_seconds: number
}

export interface QuestionResult {
  question_id: string
  correct: boolean
  correct_answer: string
  explanation: string
  feedback?: string
}

export interface SubmitPracticeResponse {
  score: number
  total: number
  passed: boolean
  results: QuestionResult[]
  confidence_after: number
  next_action: 'continue' | 'remediation' | 'complete'
  overall_feedback?: string
  percentage?: number
}

// Workflow Template types
export interface WorkflowTemplate {
  id: string
  name: string
  description: string
  duration_weeks: number
  difficulty_level: 'beginner' | 'intermediate' | 'advanced'
  nodes: WorkflowNode[]
}

// Workflow Node types
export interface WorkflowNode {
  id: string
  workflow_id: string
  node_type: 'roadmap' | 'tutor' | 'practice' | 'evaluator' | 'mistake_analysis'
  order_index: number
  input_data?: any
  output_data?: any
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped'
  started_at?: string
  completed_at?: string
  error_message?: string
  retry_count: number
}

// Workflow Status types
export interface WorkflowStatus {
  workflow_id: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  current_node_id?: string
  current_node?: WorkflowNode
  completed_nodes: WorkflowNode[]
  pending_nodes: WorkflowNode[]
  progress_percentage: number
}
