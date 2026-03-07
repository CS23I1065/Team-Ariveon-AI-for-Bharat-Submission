-- SIMPLE VERSION: Remove FK constraints and reset tutor sessions
-- Use this if the complex migration fails
-- WARNING: This will delete all existing tutor sessions

PRAGMA foreign_keys = OFF;

-- ============================================
-- 1. TUTOR_SESSIONS - Drop and recreate
-- ============================================

DROP TABLE IF EXISTS tutor_sessions;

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

-- ============================================
-- 2. PROGRESS - Drop and recreate
-- ============================================

DROP TABLE IF EXISTS progress;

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

-- ============================================
-- 3. PRACTICE_ATTEMPTS - Drop and recreate
-- ============================================

DROP TABLE IF EXISTS practice_attempts;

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

-- ============================================
-- 4. EVALUATIONS - Drop and recreate
-- ============================================

DROP TABLE IF EXISTS evaluations;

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
    recommendations TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 5. MISTAKE_ANALYSES - Drop and recreate
-- ============================================

DROP TABLE IF EXISTS mistake_analyses;

CREATE TABLE mistake_analyses (
    id TEXT PRIMARY KEY,
    evaluation_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    workflow_id TEXT NOT NULL,
    subtopic_id TEXT NOT NULL,
    mistake_type TEXT CHECK(mistake_type IN ('conceptual', 'procedural', 'careless', 'knowledge_gap')),
    severity TEXT CHECK(severity IN ('minor', 'moderate', 'critical')),
    root_cause TEXT,
    remediation_plan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 6. SUBTOPICS - Remove FK constraint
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
-- 7. WORKFLOW_NODES - Keep FK to workflows (but workflows has no FK to users)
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
-- Re-enable foreign keys
-- ============================================

PRAGMA foreign_keys = ON;

-- ============================================
-- Ensure demo user exists
-- ============================================

INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at, updated_at)
VALUES ('demo-user', 'demo@example.com', 'Demo User', 'dummy-hash', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ============================================
-- Create indexes for performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_tutor_sessions_user_id ON tutor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_workflow_id ON tutor_sessions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_subtopic_id ON tutor_sessions(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_progress_user_id ON progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_workflow_id ON progress(workflow_id);
CREATE INDEX IF NOT EXISTS idx_progress_subtopic_id ON progress(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_practice_attempts_user_id ON practice_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_workflow_id ON practice_attempts(workflow_id);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_subtopic_id ON practice_attempts(subtopic_id);

CREATE INDEX IF NOT EXISTS idx_subtopics_workflow_id ON subtopics(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_workflow_id ON workflow_nodes(workflow_id);
