-- Migration: Update users table to use learning_preferences
-- Date: 2026-01-03

-- Step 1: Create new users table with updated schema
CREATE TABLE IF NOT EXISTS users_new (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    learning_preferences TEXT, -- JSON field for flexible preferences
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Copy data from old table to new table
-- Convert old fields (level, learning_style, urgency) to JSON learning_preferences
INSERT INTO users_new (id, email, password_hash, name, learning_preferences, created_at, updated_at)
SELECT 
    id,
    email,
    password_hash,
    name,
    json_object(
        'learning_style', CASE 
            WHEN learning_style = 'guided' THEN 'visual'
            WHEN learning_style = 'direct' THEN 'reading_writing'
            ELSE 'visual'
        END,
        'pace', CASE 
            WHEN urgency = 'high' THEN 'fast'
            WHEN urgency = 'low' THEN 'slow'
            ELSE 'medium'
        END,
        'preferred_difficulty', CASE 
            WHEN level = 'high_school' THEN 'beginner'
            WHEN level = 'college' THEN 'intermediate'
            WHEN level = 'professional' THEN 'advanced'
            ELSE 'intermediate'
        END
    ) as learning_preferences,
    created_at,
    updated_at
FROM users;

-- Step 3: Drop old table
DROP TABLE users;

-- Step 4: Rename new table to users
ALTER TABLE users_new RENAME TO users;

-- Step 5: Recreate the trigger for updated_at
DROP TRIGGER IF EXISTS update_users_timestamp;
CREATE TRIGGER update_users_timestamp 
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
