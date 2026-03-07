/**
 * Simple In-Memory Storage for Prototype
 * No database required - data resets on server restart
 */

interface Workflow {
  id: string;
  user_id: string;
  user_intent: string;
  status: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  current_node_id?: string;
  metadata?: any;
}

interface WorkflowNode {
  id: string;
  workflow_id: string;
  node_type: string;
  order_index: number;
  status: string;
  input_data?: any;
  output_data?: any;
  created_at: string;
  executed_at?: string;
  error_message?: string;
}

interface Subtopic {
  id: string;
  workflow_id: string;
  title: string;
  description?: string;
  order_index: number;
  status: string;
  mastery_level: number;
  created_at: string;
}

interface TutorSession {
  id: string;
  workflow_id?: string;
  subtopic_id?: string;
  user_id: string;
  messages: any[];
  context?: any;
  status: string;
  created_at: string;
  updated_at: string;
}

interface PracticeAttempt {
  id: string;
  subtopic_id: string;
  user_id: string;
  problems: any[];
  answers: any[];
  score?: number;
  status: string;
  created_at: string;
  submitted_at?: string;
}

interface Evaluation {
  id: string;
  attempt_id: string;
  subtopic_id: string;
  results: any;
  score: number;
  passed: boolean;
  created_at: string;
}

interface Mistake {
  id: string;
  evaluation_id: string;
  subtopic_id: string;
  problem_data: any;
  user_answer: any;
  correct_answer: any;
  analysis?: any;
  remediation_plan?: any;
  created_at: string;
}

// In-memory storage
const storage = {
  workflows: new Map<string, Workflow>(),
  workflowNodes: new Map<string, WorkflowNode>(),
  subtopics: new Map<string, Subtopic>(),
  tutorSessions: new Map<string, TutorSession>(),
  practiceAttempts: new Map<string, PracticeAttempt>(),
  evaluations: new Map<string, Evaluation>(),
  mistakes: new Map<string, Mistake>(),
};

export const simpleStorage = {
  // ============ Workflows ============
  saveWorkflow: (workflow: Workflow): Workflow => {
    storage.workflows.set(workflow.id, workflow);
    return workflow;
  },

  getWorkflow: (id: string): Workflow | undefined => {
    return storage.workflows.get(id);
  },

  getAllWorkflows: (userId?: string): Workflow[] => {
    const workflows = Array.from(storage.workflows.values());
    if (userId) {
      return workflows.filter(w => w.user_id === userId);
    }
    return workflows;
  },

  updateWorkflow: (id: string, updates: Partial<Workflow>): Workflow | undefined => {
    const workflow = storage.workflows.get(id);
    if (!workflow) return undefined;
    
    const updated = { ...workflow, ...updates, updated_at: new Date().toISOString() };
    storage.workflows.set(id, updated);
    return updated;
  },

  deleteWorkflow: (id: string): boolean => {
    return storage.workflows.delete(id);
  },

  // ============ Workflow Nodes ============
  saveWorkflowNode: (node: WorkflowNode): WorkflowNode => {
    storage.workflowNodes.set(node.id, node);
    return node;
  },

  getWorkflowNode: (id: string): WorkflowNode | undefined => {
    return storage.workflowNodes.get(id);
  },

  getWorkflowNodes: (workflowId: string): WorkflowNode[] => {
    return Array.from(storage.workflowNodes.values())
      .filter(node => node.workflow_id === workflowId)
      .sort((a, b) => a.order_index - b.order_index);
  },

  updateWorkflowNode: (id: string, updates: Partial<WorkflowNode>): WorkflowNode | undefined => {
    const node = storage.workflowNodes.get(id);
    if (!node) return undefined;
    
    const updated = { ...node, ...updates };
    storage.workflowNodes.set(id, updated);
    return updated;
  },

  // ============ Subtopics ============
  saveSubtopic: (subtopic: Subtopic): Subtopic => {
    storage.subtopics.set(subtopic.id, subtopic);
    return subtopic;
  },

  getSubtopic: (id: string): Subtopic | undefined => {
    return storage.subtopics.get(id);
  },

  getWorkflowSubtopics: (workflowId: string): Subtopic[] => {
    return Array.from(storage.subtopics.values())
      .filter(st => st.workflow_id === workflowId)
      .sort((a, b) => a.order_index - b.order_index);
  },

  updateSubtopic: (id: string, updates: Partial<Subtopic>): Subtopic | undefined => {
    const subtopic = storage.subtopics.get(id);
    if (!subtopic) return undefined;
    
    const updated = { ...subtopic, ...updates };
    storage.subtopics.set(id, updated);
    return updated;
  },

  // ============ Tutor Sessions ============
  saveTutorSession: (session: TutorSession): TutorSession => {
    storage.tutorSessions.set(session.id, session);
    return session;
  },

  getTutorSession: (id: string): TutorSession | undefined => {
    return storage.tutorSessions.get(id);
  },

  getAllTutorSessions: (userId?: string): TutorSession[] => {
    const sessions = Array.from(storage.tutorSessions.values());
    if (userId) {
      return sessions.filter(s => s.user_id === userId);
    }
    return sessions;
  },

  updateTutorSession: (id: string, updates: Partial<TutorSession>): TutorSession | undefined => {
    const session = storage.tutorSessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...updates, updated_at: new Date().toISOString() };
    storage.tutorSessions.set(id, updated);
    return updated;
  },

  // ============ Practice Attempts ============
  savePracticeAttempt: (attempt: PracticeAttempt): PracticeAttempt => {
    storage.practiceAttempts.set(attempt.id, attempt);
    return attempt;
  },

  getPracticeAttempt: (id: string): PracticeAttempt | undefined => {
    return storage.practiceAttempts.get(id);
  },

  getSubtopicAttempts: (subtopicId: string): PracticeAttempt[] => {
    return Array.from(storage.practiceAttempts.values())
      .filter(a => a.subtopic_id === subtopicId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  updatePracticeAttempt: (id: string, updates: Partial<PracticeAttempt>): PracticeAttempt | undefined => {
    const attempt = storage.practiceAttempts.get(id);
    if (!attempt) return undefined;
    
    const updated = { ...attempt, ...updates };
    storage.practiceAttempts.set(id, updated);
    return updated;
  },

  // ============ Evaluations ============
  saveEvaluation: (evaluation: Evaluation): Evaluation => {
    storage.evaluations.set(evaluation.id, evaluation);
    return evaluation;
  },

  getEvaluation: (id: string): Evaluation | undefined => {
    return storage.evaluations.get(id);
  },

  getAttemptEvaluation: (attemptId: string): Evaluation | undefined => {
    return Array.from(storage.evaluations.values())
      .find(e => e.attempt_id === attemptId);
  },

  getSubtopicEvaluations: (subtopicId: string): Evaluation[] => {
    return Array.from(storage.evaluations.values())
      .filter(e => e.subtopic_id === subtopicId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  // ============ Mistakes ============
  saveMistake: (mistake: Mistake): Mistake => {
    storage.mistakes.set(mistake.id, mistake);
    return mistake;
  },

  getMistake: (id: string): Mistake | undefined => {
    return storage.mistakes.get(id);
  },

  getEvaluationMistakes: (evaluationId: string): Mistake[] => {
    return Array.from(storage.mistakes.values())
      .filter(m => m.evaluation_id === evaluationId);
  },

  getSubtopicMistakes: (subtopicId: string): Mistake[] => {
    return Array.from(storage.mistakes.values())
      .filter(m => m.subtopic_id === subtopicId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  // ============ Utility ============
  clearAll: () => {
    storage.workflows.clear();
    storage.workflowNodes.clear();
    storage.subtopics.clear();
    storage.tutorSessions.clear();
    storage.practiceAttempts.clear();
    storage.evaluations.clear();
    storage.mistakes.clear();
  },

  getStats: () => {
    return {
      workflows: storage.workflows.size,
      nodes: storage.workflowNodes.size,
      subtopics: storage.subtopics.size,
      sessions: storage.tutorSessions.size,
      attempts: storage.practiceAttempts.size,
      evaluations: storage.evaluations.size,
      mistakes: storage.mistakes.size,
    };
  },
};
