import { db } from './db';

console.log('=== Checking Database Tables ===\n');

const tables = db.prepare(`
  SELECT name FROM sqlite_master WHERE type='table' ORDER BY name
`).all() as { name: string }[];

console.log('Tables:', tables.map(t => t.name).join(', '));

if (tables.find(t => t.name === 'workflows')) {
  console.log('\n=== Workflows Table Schema ===');
  const workflowSchema = db.prepare('PRAGMA table_info(workflows)').all();
  console.log(workflowSchema);
} else {
  console.log('\n❌ workflows table does not exist!');
}

if (tables.find(t => t.name === 'users')) {
  console.log('\n=== Users Table Schema ===');
  const userSchema = db.prepare('PRAGMA table_info(users)').all();
  console.log(userSchema);
}
