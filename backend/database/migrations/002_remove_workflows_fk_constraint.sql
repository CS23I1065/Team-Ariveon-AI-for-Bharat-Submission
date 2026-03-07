-- Migration: Remove foreign key constraint from workflows table
-- SQLite doesn't support ALTER TABLE DROP CONSTRAINT, so we need to recreate the table

-- Step 1: Create new workflows table without FK constraint
CREATE TABLE IF NOT EXISTS workflows_new (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    user_intent TEXT NOT NULL,
    generated_roadmap TEXT,
    status TEXT CHECK(status IN ('pending', 'in_progress', 'completed', 'failed')) DEFAULT 'pending',
    current_node_id TEXT,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Copy existing data
INSERT INTO workflows_new 
SELECT id, user_id, user_intent, generated_roadmap, status, current_node_id, metadata, created_at, updated_at
FROM workflows;

-- Step 3: Drop old table
DROP TABLE workflows;

-- Step 4: Rename new table
ALTER TABLE workflows_new RENAME TO workflows;

-- Step 5: Recreate indexes if any existed
CREATE INDEX IF NOT EXISTS idx_workflows_user_id ON workflows(user_id);
CREATE INDEX IF NOT EXISTS idx_workflows_status ON workflows(status);
