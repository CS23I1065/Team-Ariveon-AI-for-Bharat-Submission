import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import { getDb } from './db';

/**
 * Seed database with demo data
 */
export async function seedDatabase(): Promise<void> {
  try {
    console.log('🌱 Seeding database with demo data...');
    
    const db = getDb();

    // Check if demo user exists
    const existingUser = db.prepare('SELECT id FROM users WHERE id = ?').get('demo-user');
    
    if (!existingUser) {
      // Create demo user
      const hashedPassword = await bcrypt.hash('demo1234', 10);
      
      db.prepare(`
        INSERT INTO users (id, email, password_hash, name, learning_preferences)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        'demo-user',
        'demo@example.com',
        hashedPassword,
        'Demo User',
        JSON.stringify({
          learning_style: 'visual',
          pace: 'medium',
          preferred_difficulty: 'intermediate',
          goals: ['Learn new skills', 'Build projects'],
          interests: ['Technology', 'Science']
        })
      );

      console.log('✅ Demo user created (ID: demo-user, Email: demo@example.com)');
    } else {
      console.log('ℹ️  Demo user already exists');
    }

    console.log('✅ Database seeding complete');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
}

// Auto-run if executing directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}
