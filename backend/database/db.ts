import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/**
 * SQLite Database Connection Singleton
 */
class DatabaseConnection {
  private static instance: Database.Database | null = null;
  private static dbPath: string;

  /**
   * Get database instance (singleton pattern)
   */
  public static getInstance(): Database.Database {
    if (!DatabaseConnection.instance) {
      // Get database path from environment or use default
      DatabaseConnection.dbPath = process.env.DATABASE_PATH || path.join(__dirname, '..', '..', 'database', 'mic_mvp.db');
      
      // Ensure database directory exists
      const dbDir = path.dirname(DatabaseConnection.dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      // Create database connection
      DatabaseConnection.instance = new Database(DatabaseConnection.dbPath);
      
      // Disable foreign keys (not using FK constraints for MVP)
      DatabaseConnection.instance.pragma('foreign_keys = OFF');
      
      // Enable WAL mode for better concurrency
      DatabaseConnection.instance.pragma('journal_mode = WAL');
      
      console.log(`✅ Database connected (FK: OFF): ${DatabaseConnection.dbPath}`);
    }

    return DatabaseConnection.instance;
  }

  /**
   * Close database connection
   */
  public static close(): void {
    if (DatabaseConnection.instance) {
      DatabaseConnection.instance.close();
      DatabaseConnection.instance = null;
      console.log('✅ Database connection closed');
    }
  }

  /**
   * Get database path
   */
  public static getPath(): string {
    return DatabaseConnection.dbPath;
  }
}

// Export singleton instance
export const db = DatabaseConnection.getInstance();

// Export helper functions
export const getDb = () => DatabaseConnection.getInstance();
export const closeDb = () => DatabaseConnection.close();
export const getDbPath = () => DatabaseConnection.getPath();

export default db;
