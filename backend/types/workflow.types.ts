/**
 * Workflow-related type definitions
 */

import { NodeType } from '../lib/nodes/node-contracts';

/**
 * Workflow status
 */
export type WorkflowStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

/**
 * Workflow entity (from database)
 */
export interface Workflow {
  id: string;
  user_id: string;
  user_intent: string;
  generated_roadmap: string | null;
  status: WorkflowStatus;
  current_node_id: string | null;
  metadata: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Workflow with parsed fields
 */
export interface WorkflowWithParsed extends Omit<Workflow, 'generated_roadmap' | 'metadata'> {
  generated_roadmap: GeneratedRoadmap | null;
  metadata: WorkflowMetadata | null;
}

/**
 * Generated roadmap structure (stored in workflow.generated_roadmap)
 */
export interface GeneratedRoadmap {
  title: string;
  description: string;
  estimated_duration: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  topics: RoadmapTopicData[];
  total_topics: number;
  total_subtopics: number;
  created_at: string;
}

export interface RoadmapTopicData {
  id: string;
  title: string;
  description: string;
  order_index: number;
  subtopics: RoadmapSubtopicData[];
}

export interface RoadmapSubtopicData {
  id: string;
  title: string;
  description: string;
  order_index: number;
  estimated_duration_minutes: number;
  learning_objectives: string[];
  key_concepts: string[];
}

/**
 * Workflow metadata
 */
export interface WorkflowMetadata {
  learning_goal?: string;
  difficulty_level?: string;
  time_constraint?: string;
  prior_knowledge?: string[];
  started_at?: string;
  completed_at?: string;
  total_time_spent_seconds?: number;
  completion_percentage?: number;
  [key: string]: any;
}

/**
 * Workflow node entity (from database)
 */
export interface WorkflowNode {
  id: string;
  workflow_id: string;
  node_type: NodeType;
  order_index: number;
  input_data: string | null;
  output_data: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
  retry_count: number;
  created_at: string;
  updated_at: string;
}

/**
 * Workflow node with parsed data
 */
export interface WorkflowNodeWithParsed extends Omit<WorkflowNode, 'input_data' | 'output_data'> {
  input_data: Record<string, any> | null;
  output_data: Record<string, any> | null;
}

/**
 * Node transition entity (from database)
 */
export interface NodeTransition {
  id: string;
  workflow_id: string;
  from_node_id: string;
  to_node_id: string;
  transition_type: 'success' | 'failure' | 'conditional' | 'skip';
  condition_met: boolean;
  metadata: string | null;
  created_at: string;
}

/**
 * Node transition with parsed metadata
 */
export interface NodeTransitionWithParsed extends Omit<NodeTransition, 'metadata'> {
  metadata: NodeTransitionMetadata | null;
}

export interface NodeTransitionMetadata {
  condition?: string;
  reason?: string;
  score?: number;
  [key: string]: any;
}

/**
 * Workflow creation input
 */
export interface CreateWorkflowInput {
  user_id: string;
  user_intent: string;
  learning_goal?: string;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  time_constraint?: string;
  prior_knowledge?: string[];
}

/**
 * Workflow update input
 */
export interface UpdateWorkflowInput {
  status?: WorkflowStatus;
  current_node_id?: string;
  generated_roadmap?: GeneratedRoadmap;
  metadata?: Partial<WorkflowMetadata>;
}

/**
 * Workflow execution context
 */
export interface WorkflowExecutionContext {
  workflow_id: string;
  user_id: string;
  current_node: WorkflowNode;
  previous_node?: WorkflowNode;
  workflow_state: WorkflowState;
  session_data: Record<string, any>;
}

/**
 * Workflow state (runtime state, not persisted directly)
 */
export interface WorkflowState {
  workflow_id: string;
  current_node_id: string | null;
  node_history: string[]; // Array of node IDs
  session_variables: Record<string, any>;
  error_count: number;
  last_checkpoint: string | null;
}

/**
 * Workflow progress summary
 */
export interface WorkflowProgress {
  workflow_id: string;
  total_nodes: number;
  completed_nodes: number;
  current_node_index: number;
  completion_percentage: number;
  total_subtopics: number;
  completed_subtopics: number;
  average_confidence_score: number;
  total_time_spent_seconds: number;
  estimated_time_remaining_seconds: number;
}

/**
 * Workflow summary (for listing)
 */
export interface WorkflowSummary {
  id: string;
  user_intent: string;
  status: WorkflowStatus;
  completion_percentage: number;
  total_topics: number;
  completed_topics: number;
  created_at: string;
  updated_at: string;
}

/**
 * Workflow execution options
 */
export interface WorkflowExecutionOptions {
  auto_progress?: boolean; // Auto-move to next node on completion
  skip_optional_nodes?: boolean;
  max_retry_per_node?: number;
  timeout_per_node_ms?: number;
  checkpoint_enabled?: boolean;
}

/**
 * Node execution result
 */
export interface NodeExecutionResult {
  nodeId: string;
  nodeType: NodeType;
  success: boolean;
  output: any;
  error?: string;
}
