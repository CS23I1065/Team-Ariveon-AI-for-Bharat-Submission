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
  time_commitment_hours?: number
  level?: 'beginner' | 'intermediate' | 'advanced'
}

export interface GenerateWorkflowResponse {
  workflow: Workflow
}

export interface SubtopicProgress {
  subtopic_id: string
  status: 'not_started' | 'in_progress' | 'completed' | 'needs_remediation'
  confidence: number
  time_spent_seconds: number
  attempts: number
  last_accessed: string | null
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
  subtopic_id: string
  context?: string
}

export interface UpdateTutorSessionRequest {
  user_message: string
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
  subtopic_id: string
  num_questions?: number
  difficulty?: 'easy' | 'medium' | 'hard'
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
  session_id: string
  answers: Answer[]
}

export interface QuestionResult {
  question_id: string
  correct: boolean
  correct_answer: string
  explanation: string
}

export interface SubmitPracticeResponse {
  score: number
  total: number
  passed: boolean
  results: QuestionResult[]
  confidence_after: number
  next_action: 'continue' | 'remediation' | 'complete'
}
