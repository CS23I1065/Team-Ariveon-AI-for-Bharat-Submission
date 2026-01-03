-- MIC MVP Database Schema
-- SQLite Database for Adaptive Learning Platform
-- Created: 2026-01-02

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    learning_preferences TEXT, -- JSON field for learning preferences
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- WORKFLOWS
-- ============================================

CREATE TABLE IF NOT EXISTS workflows (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    user_intent TEXT NOT NULL, -- What the user wants to learn
    generated_roadmap TEXT, -- JSON field for the generated roadmap
    status TEXT CHECK(status IN ('pending', 'in_progress', 'completed', 'failed')) DEFAULT 'pending',
    current_node_id TEXT, -- Current node being executed
    metadata TEXT, -- JSON field for additional metadata
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- WORKFLOW NODES
-- ============================================

CREATE TABLE IF NOT EXISTS workflow_nodes (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    node_type TEXT CHECK(node_type IN ('roadmap', 'tutor_prompt_generator', 'tutor', 'practice', 'evaluator', 'mistake_analysis', 'n8n_webhook')) NOT NULL,
    order_index INTEGER NOT NULL,
    input_data TEXT, -- JSON field for node input
    output_data TEXT, -- JSON field for node output
    status TEXT CHECK(status IN ('pending', 'in_progress', 'completed', 'failed', 'skipped')) DEFAULT 'pending',
    started_at DATETIME,
    completed_at DATETIME,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);

-- ============================================
-- SUBTOPICS (from generated roadmap)
-- ============================================

CREATE TABLE IF NOT EXISTS subtopics (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    parent_topic TEXT, -- Parent topic name
    learning_objectives TEXT, -- JSON array
    estimated_duration_minutes INTEGER,
    metadata TEXT, -- JSON field for additional data
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE
);

-- ============================================
-- PROGRESS TRACKING (per subtopic)
-- ============================================

CREATE TABLE IF NOT EXISTS progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    status TEXT CHECK(status IN ('not_started', 'in_progress', 'completed', 'struggling')) DEFAULT 'not_started',
    confidence_score INTEGER DEFAULT 0 CHECK(confidence_score >= 0 AND confidence_score <= 100),
    time_spent_seconds INTEGER DEFAULT 0,
    last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    metadata TEXT, -- JSON field
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE,
    UNIQUE(user_id, subtopic_id)
);

-- ============================================
-- TUTOR SESSIONS
-- ============================================

CREATE TABLE IF NOT EXISTS tutor_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    conversation_history TEXT, -- JSON array of messages
    system_prompt TEXT,
    status TEXT CHECK(status IN ('active', 'paused', 'completed', 'abandoned')) DEFAULT 'active',
    understanding_level INTEGER CHECK(understanding_level >= 0 AND understanding_level <= 100),
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);

-- ============================================
-- PRACTICE ATTEMPTS
-- ============================================

CREATE TABLE IF NOT EXISTS practice_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    user_answer TEXT NOT NULL,
    expected_answer TEXT,
    score INTEGER CHECK(score >= 0 AND score <= 100),
    is_correct BOOLEAN,
    feedback TEXT,
    attempt_number INTEGER DEFAULT 1,
    time_taken_seconds INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);

-- ============================================
-- EVALUATIONS
-- ============================================

CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    practice_attempt_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    score INTEGER CHECK(score >= 0 AND score <= 100),
    feedback TEXT NOT NULL,
    strengths TEXT, -- JSON array
    weaknesses TEXT, -- JSON array
    suggestions TEXT, -- JSON array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (practice_attempt_id) REFERENCES practice_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);

-- ============================================
-- MISTAKE ANALYSIS
-- ============================================

CREATE TABLE IF NOT EXISTS mistake_analyses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    recurring_mistakes TEXT, -- JSON array of RecurringMistake objects
    root_causes TEXT, -- JSON array
    recommended_actions TEXT, -- JSON array of RecommendedAction objects
    confidence_adjustment INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subtopic_id) REFERENCES subtopics(id) ON DELETE CASCADE
);

-- ============================================
-- NODE TRANSITIONS (workflow execution history)
-- ============================================

CREATE TABLE IF NOT EXISTS node_transitions (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    from_node_id TEXT,
    to_node_id TEXT NOT NULL,
    transition_type TEXT CHECK(transition_type IN ('success', 'failure', 'conditional', 'skip')),
    condition_met BOOLEAN,
    metadata TEXT, -- JSON field
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflows(id) ON DELETE CASCADE,
    FOREIGN KEY (from_node_id) REFERENCES workflow_nodes(id),
    FOREIGN KEY (to_node_id) REFERENCES workflow_nodes(id)
);

-- ============================================
-- INDEXES
-- ============================================

-- User indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Workflow indexes
CREATE INDEX IF NOT EXISTS idx_workflows_user_id ON workflows(user_id);
CREATE INDEX IF NOT EXISTS idx_workflows_status ON workflows(status);

-- Workflow nodes indexes
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_workflow_id ON workflow_nodes(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_status ON workflow_nodes(status);

-- Subtopics indexes
CREATE INDEX IF NOT EXISTS idx_subtopics_workflow_id ON subtopics(workflow_id);

-- Progress indexes
CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_workflow_id ON progress(workflow_id);
CREATE INDEX IF NOT EXISTS idx_progress_subtopic_id ON progress(subtopic_id);

-- Tutor sessions indexes
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_user_id ON tutor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_workflow_id ON tutor_sessions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_subtopic_id ON tutor_sessions(subtopic_id);

-- Practice attempts indexes
CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_id ON practice_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_subtopic_id ON practice_attempts(subtopic_id);

-- Evaluations indexes
CREATE INDEX IF NOT EXISTS idx_evaluations_user_id ON evaluations(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_subtopic_id ON evaluations(subtopic_id);

-- Mistake analyses indexes
CREATE INDEX IF NOT EXISTS idx_mistake_analyses_user_id ON mistake_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_mistake_analyses_subtopic_id ON mistake_analyses(subtopic_id);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update users.updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_users_timestamp
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update workflows.updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_workflows_timestamp
AFTER UPDATE ON workflows
FOR EACH ROW
BEGIN
    UPDATE workflows SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update workflow_nodes.updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_workflow_nodes_timestamp
AFTER UPDATE ON workflow_nodes
FOR EACH ROW
BEGIN
    UPDATE workflow_nodes SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update subtopics.updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_subtopics_timestamp
AFTER UPDATE ON subtopics
FOR EACH ROW
BEGIN
    UPDATE subtopics SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update tutor_sessions.updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_tutor_sessions_timestamp
AFTER UPDATE ON tutor_sessions
FOR EACH ROW
BEGIN
    UPDATE tutor_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
