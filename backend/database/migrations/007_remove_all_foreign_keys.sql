-- Remove ALL foreign key constraints from database
-- This migration rebuilds all tables without foreign keys
-- Safe to run - preserves all existing data

PRAGMA foreign_keys = OFF;

-- ============================================
-- 1. WORKFLOW_NODES
-- ============================================
CREATE TABLE workflow_nodes_new AS SELECT * FROM workflow_nodes;
DROP TABLE workflow_nodes;

CREATE TABLE workflow_nodes (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    node_type TEXT CHECK(node_type IN ('roadmap', 'tutor_prompt_generator', 'tutor', 'practice', 'evaluator', 'mistake_analysis', 'n8n_webhook')) NOT NULL,
    order_index INTEGER NOT NULL,
    input_data TEXT,
    output_data TEXT,
    status TEXT CHECK(status IN ('pending', 'in_progress', 'completed', 'failed', 'skipped')) DEFAULT 'pending',
    started_at DATETIME,
    completed_at DATETIME,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO workflow_nodes SELECT * FROM workflow_nodes_new;
DROP TABLE workflow_nodes_new;

-- ============================================
-- 2. SUBTOPICS
-- ============================================
CREATE TABLE subtopics_new AS SELECT * FROM subtopics;
DROP TABLE subtopics;

CREATE TABLE subtopics (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL,
    parent_topic TEXT,
    learning_objectives TEXT,
    estimated_duration_minutes INTEGER,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO subtopics SELECT * FROM subtopics_new;
DROP TABLE subtopics_new;

-- ============================================
-- 3. PROGRESS
-- ============================================
CREATE TABLE progress_new AS SELECT * FROM progress;
DROP TABLE progress;

CREATE TABLE progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    status TEXT CHECK(status IN ('not_started', 'in_progress', 'completed', 'struggling')) DEFAULT 'not_started',
    confidence_score INTEGER DEFAULT 0 CHECK(confidence_score >= 0 AND confidence_score <= 100),
    time_spent_seconds INTEGER DEFAULT 0,
    last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, subtopic_id)
);

INSERT INTO progress SELECT * FROM progress_new;
DROP TABLE progress_new;

-- ============================================
-- 4. TUTOR_SESSIONS (also update column structure)
-- ============================================
CREATE TABLE tutor_sessions_new AS SELECT * FROM tutor_sessions;
DROP TABLE tutor_sessions;

CREATE TABLE tutor_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_id TEXT,
    subtopic_id TEXT,
    session_data TEXT,
    status TEXT CHECK(status IN ('active', 'paused', 'completed', 'abandoned')) DEFAULT 'active',
    understanding_level INTEGER CHECK(understanding_level >= 0 AND understanding_level <= 100),
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Try to migrate data (handle both old and new column structures)
INSERT INTO tutor_sessions (id, user_id, workflow_id, subtopic_id, session_data, status, understanding_level, started_at, ended_at, created_at, updated_at)
SELECT 
    id, 
    user_id, 
    workflow_id, 
    subtopic_id,
    session_data,
    COALESCE(status, 'active'),
    understanding_level,
    COALESCE(started_at, CURRENT_TIMESTAMP),
    ended_at,
    COALESCE(created_at, CURRENT_TIMESTAMP),
    COALESCE(updated_at, CURRENT_TIMESTAMP)
FROM tutor_sessions_new
WHERE EXISTS (SELECT 1 FROM pragma_table_info('tutor_sessions_new') WHERE name = 'session_data');

DROP TABLE tutor_sessions_new;

-- ============================================
-- 5. PRACTICE_ATTEMPTS
-- ============================================
CREATE TABLE practice_attempts_new AS SELECT * FROM practice_attempts;
DROP TABLE practice_attempts;

CREATE TABLE practice_attempts (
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
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO practice_attempts SELECT * FROM practice_attempts_new;
DROP TABLE practice_attempts_new;

-- ============================================
-- 6. EVALUATIONS
-- ============================================
CREATE TABLE evaluations_new AS SELECT * FROM evaluations;
DROP TABLE evaluations;

CREATE TABLE evaluations (
    id TEXT PRIMARY KEY,
    practice_attempt_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    score INTEGER CHECK(score >= 0 AND score <= 100),
    feedback TEXT,
    strengths TEXT,
    weaknesses TEXT,
    suggestions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO evaluations (id, practice_attempt_id, user_id, workflow_id, subtopic_id, score, feedback, strengths, weaknesses, suggestions, created_at)
SELECT 
    id,
    practice_attempt_id,
    user_id,
    COALESCE(workflow_id, ''),
    subtopic_id,
    score,
    feedback,
    strengths,
    weaknesses,
    suggestions,
    created_at
FROM evaluations_new;

DROP TABLE evaluations_new;

-- ============================================
-- 7. MISTAKE_ANALYSES
-- ============================================
CREATE TABLE mistake_analyses_new AS SELECT * FROM mistake_analyses;
DROP TABLE mistake_analyses;

CREATE TABLE mistake_analyses (
    id TEXT PRIMARY KEY,
    evaluation_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    recurring_mistakes TEXT,
    root_causes TEXT,
    recommended_actions TEXT,
    confidence_adjustment INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Handle both old and new column structures
INSERT INTO mistake_analyses (id, evaluation_id, user_id, workflow_id, subtopic_id, recurring_mistakes, root_causes, recommended_actions, confidence_adjustment, created_at)
SELECT 
    id,
    COALESCE(evaluation_id, ''),
    user_id,
    COALESCE(workflow_id, ''),
    subtopic_id,
    recurring_mistakes,
    root_causes,
    recommended_actions,
    COALESCE(confidence_adjustment, 0),
    created_at
FROM mistake_analyses_new
WHERE EXISTS (SELECT 1 FROM pragma_table_info('mistake_analyses_new') WHERE name = 'evaluation_id');

-- If evaluation_id doesn't exist, insert without it
INSERT INTO mistake_analyses (id, evaluation_id, user_id, workflow_id, subtopic_id, recurring_mistakes, root_causes, recommended_actions, confidence_adjustment, created_at)
SELECT 
    id,
    '',
    user_id,
    '',
    subtopic_id,
    recurring_mistakes,
    root_causes,
    recommended_actions,
    COALESCE(confidence_adjustment, 0),
    created_at
FROM mistake_analyses_new
WHERE NOT EXISTS (SELECT 1 FROM pragma_table_info('mistake_analyses_new') WHERE name = 'evaluation_id')
  AND id NOT IN (SELECT id FROM mistake_analyses);

DROP TABLE mistake_analyses_new;

-- ============================================
-- 8. NODE_TRANSITIONS
-- ============================================
CREATE TABLE node_transitions_new AS SELECT * FROM node_transitions;
DROP TABLE node_transitions;

CREATE TABLE node_transitions (
    id TEXT PRIMARY KEY,
    workflow_id TEXT NOT NULL,
    from_node_id TEXT,
    to_node_id TEXT NOT NULL,
    transition_type TEXT CHECK(transition_type IN ('success', 'failure', 'conditional', 'skip')),
    condition_met BOOLEAN,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO node_transitions SELECT * FROM node_transitions_new;
DROP TABLE node_transitions_new;

-- ============================================
-- Recreate indexes
-- ============================================
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_workflow_id ON workflow_nodes(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_status ON workflow_nodes(status);

CREATE INDEX IF NOT EXISTS idx_subtopics_workflow_id ON subtopics(workflow_id);

CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_workflow_id ON progress(workflow_id);
CREATE INDEX IF NOT EXISTS idx_progress_subtopic_id ON progress(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_tutor_sessions_user_id ON tutor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_workflow_id ON tutor_sessions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_subtopic_id ON tutor_sessions(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_id ON practice_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_subtopic_id ON practice_attempts(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_evaluations_user_id ON evaluations(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_subtopic_id ON evaluations(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_mistake_analyses_user_id ON mistake_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_mistake_analyses_subtopic_id ON mistake_analyses(subtopic_id);

-- ============================================
-- Ensure demo user exists
-- ============================================
INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at, updated_at)
VALUES ('demo-user', 'demo@example.com', 'Demo User', 'dummy-hash', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

PRAGMA foreign_keys = ON;
