-- Remove all foreign key constraints that reference users table
-- This allows demo workflows to work without valid user records

-- ============================================
-- 1. TUTOR_SESSIONS - Remove FK constraints  
-- ============================================

PRAGMA foreign_keys = OFF;

-- Drop and recreate to ensure clean schema
DROP TABLE IF EXISTS tutor_sessions_backup;
CREATE TABLE tutor_sessions_backup AS SELECT * FROM tutor_sessions;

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

-- Note: If migration fails due to column mismatch, manually inspect tutor_sessions_backup
-- and adjust the INSERT statement accordingly

-- ============================================
-- 2. PROGRESS - Remove FK constraints
-- ============================================

CREATE TABLE progress_new (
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

INSERT INTO progress_new
SELECT id, user_id, workflow_id, subtopic_id, status, confidence_score, 
       time_spent_seconds, last_accessed_at, completed_at, metadata, created_at, updated_at
FROM progress;

DROP TABLE progress;
ALTER TABLE progress_new RENAME TO progress;

-- ============================================
-- 3. PRACTICE_ATTEMPTS - Remove FK constraints
-- ============================================

CREATE TABLE practice_attempts_new (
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

INSERT INTO practice_attempts_new
SELECT id, user_id, workflow_id, subtopic_id, problem_statement, user_answer,
       expected_answer, score, is_correct, feedback, attempt_number, time_taken_seconds, created_at
FROM practice_attempts;

DROP TABLE practice_attempts;
ALTER TABLE practice_attempts_new RENAME TO practice_attempts;

-- ============================================
-- 4. EVALUATIONS - Remove FK constraints
-- ============================================

CREATE TABLE evaluations_new (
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

INSERT INTO evaluations_new
SELECT id, practice_attempt_id, user_id, workflow_id, subtopic_id,
       score, feedback, strengths, weaknesses, recommendations, created_at
FROM evaluations;

DROP TABLE evaluations;
ALTER TABLE evaluations_new RENAME TO evaluations;

-- ============================================
-- 5. MISTAKE_ANALYSES - Remove FK constraints
-- ============================================

CREATE TABLE mistake_analyses_new (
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

INSERT INTO mistake_analyses_new
SELECT id, evaluation_id, user_id, workflow_id, subtopic_id,
       mistake_type, severity, root_cause, remediation_plan, created_at
FROM mistake_analyses;

DROP TABLE mistake_analyses;
ALTER TABLE mistake_analyses_new RENAME TO mistake_analyses;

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
