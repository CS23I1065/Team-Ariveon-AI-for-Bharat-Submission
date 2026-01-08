const { db } = require('./database/db');

const subtopicId = '3aa0ce3c-a717-4675-bd77-20e9c3d6c2aa';

console.log('Checking progress for subtopic:', subtopicId);
const progress = db.prepare('SELECT * FROM progress WHERE subtopic_id = ?').all(subtopicId);
console.log('Progress:', progress);

console.log('Checking mistake analyses for subtopic:', subtopicId);
const mistakes = db.prepare('SELECT * FROM mistake_analyses WHERE subtopic_id = ?').all(subtopicId);
console.log('Mistakes:', mistakes);
