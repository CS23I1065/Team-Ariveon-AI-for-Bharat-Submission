/**
 * Database Migration Runner
 * Applies SQL migrations to the database
 */

import fs from 'fs';
import path from 'path';
import { db } from './db';

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

/**
 * Run a specific migration file
 */
export function runMigration(migrationFile: string): void {
  const migrationPath = path.join(MIGRATIONS_DIR, migrationFile);
  
  if (!fs.existsSync(migrationPath)) {
    throw new Error(`Migration file not found: ${migrationFile}`);
  }

  console.log(`Running migration: ${migrationFile}`);
  
  const sql = fs.readFileSync(migrationPath, 'utf-8');
  
  try {
    // Execute the entire migration file
    db.exec(sql);
    console.log(`✅ Migration completed: ${migrationFile}`);
  } catch (error: any) {
    console.error(`❌ Migration failed: ${migrationFile}`);
    console.error(error.message);
    throw error;
  }
}

/**
 * Run all pending migrations
 */
export function runAllMigrations(): void {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    console.log('No migrations directory found');
    return;
  }

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter(f => f.endsWith('.sql'))
    .sort(); // Run in alphabetical order

  if (migrationFiles.length === 0) {
    console.log('No migrations to run');
    return;
  }

  console.log(`Found ${migrationFiles.length} migration(s)`);

  for (const file of migrationFiles) {
    runMigration(file);
  }

  console.log('✅ All migrations completed');
}

// Run if executed directly
if (require.main === module) {
  const specificMigration = process.argv[2];
  
  if (specificMigration) {
    console.log(`🔄 Running specific migration: ${specificMigration}\n`);
    runMigration(specificMigration);
    console.log('\n✅ Migration complete!');
  } else {
    console.log('🔄 Running database migrations...\n');
    runAllMigrations();
    console.log('\n✅ Migrations complete!');
  }
  
  process.exit(0);
}
