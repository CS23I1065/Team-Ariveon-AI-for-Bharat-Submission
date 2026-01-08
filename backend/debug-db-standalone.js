const Database = require('better-sqlite3');
const path = require('path');

const dbPath = '/home/santhanam/mic_mvp/database/mic_mvp.db';
const db = new Database(dbPath);

const subtopicId = '3aa0ce3c-a717-4675-bd77-20e9c3d6c2aa';

console.log('Checking progress table info:');
const columns = db.prepare('PRAGMA table_info(progress)').all();
console.log('Columns:', columns.map(c => c.name));

