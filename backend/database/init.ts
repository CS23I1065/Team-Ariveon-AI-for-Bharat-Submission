import fs from 'fs';
import path from 'path';
import { getDb } from './db';
import { seedDatabase } from './seed';

/**
 * Initialize database with schema
 */
export async function initializeDatabase(): Promise<void> {
  let db;
  
  try {
    console.log('🔧 Initializing database...');

    // Get database instance
    db = getDb();

    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');

    // Execute the entire schema at once
    db.exec(schema);

    console.log('✅ Database initialized successfully');
    console.log(`📍 Database location: ${path.join(__dirname, '..', '..', 'database', 'mic_mvp.db')}`);

    // Verify tables
    const tables = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='table' 
      ORDER BY name
    `).all();

    console.log(`✅ Created ${tables.length} tables:`);
    tables.forEach((table: any) => {
      console.log(`   - ${table.name}`);
    });

    // Seed database with demo data
    await seedDatabase();

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

/**
 * Check if database is initialized
 */
export function isDatabaseInitialized(): boolean {
  try {
    const db = getDb();
    const result = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='users'
    `).get();
    
    return !!result;
  } catch {
    return false;
  }
}

/**
 * Reset database (for testing)
 */
export async function resetDatabase(): Promise<void> {
  console.log('⚠️  Resetting database...');
  
  const db = getDb();
  
  const tables = [
    'node_transitions',
    'mistake_analyses',
    'evaluations',
    'practice_attempts',
    'tutor_sessions',
    'subtopics',
    'progress',
    'workflow_nodes',
    'workflows',
    'users'
  ];

  for (const table of tables) {
    try {
      db.exec(`DELETE FROM ${table}`);
    } catch (error) {
      // Ignore if table doesn't exist
    }
  }

  console.log('✅ Database reset complete');
}

// Auto-initialize if running directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('✅ Database setup complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database setup failed:', error);
      process.exit(1);
    });
}
