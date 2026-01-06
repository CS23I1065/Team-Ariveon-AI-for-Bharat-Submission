import { db } from '../database/db';
import logger from '../utils/logger';

const updateSchema = () => {
    try {
        logger.info('Updating database schema...');

        // Check if session_data column exists
        const tableInfo = db.prepare('PRAGMA table_info(tutor_sessions)').all() as any[];
        const hasSessionData = tableInfo.some(col => col.name === 'session_data');

        if (!hasSessionData) {
            logger.info('Adding session_data column to tutor_sessions table...');
            db.prepare('ALTER TABLE tutor_sessions ADD COLUMN session_data TEXT').run();
            logger.info('Column added successfully.');
        } else {
            logger.info('session_data column already exists.');
        }

    } catch (error: any) {
        logger.error('Failed to update schema', { error: error.message });
    }
};

updateSchema();
