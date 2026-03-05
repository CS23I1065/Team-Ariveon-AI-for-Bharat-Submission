import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { asyncHandler } from '../middleware/error.middleware';
import logger from '../utils/logger';

const router = express.Router();

/**
 * Register new user (context only, no authentication)
 * POST /api/auth/register
 */
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const { name, learning_preferences } = req.body;

  // Generate a session ID for the user
  const userId = uuidv4();
  
  logger.info('User session created', { userId, name });

  res.status(201).json({
    message: 'Session created successfully',
    user: {
      id: userId,
      name,
      learning_preferences: learning_preferences || null,
    }
  });
}));

export default router;
