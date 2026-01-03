import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database/db';
import { hashPassword, comparePassword } from '../lib/auth/password';
import { generateToken } from '../lib/auth/jwt';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import { validate, registerSchema, loginSchema, updateProfileSchema } from '../middleware/validation.middleware';
import logger, { logRequest, logResponse, logError } from '../utils/logger';

const router = express.Router();

/**
 * Register new user
 * POST /api/auth/register
 */
router.post('/register', validate(registerSchema), asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name, learning_preferences } = req.body;

  // Check if user already exists
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existingUser) {
    throw new AppError('User with this email already exists', 409);
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const userId = uuidv4();
  
  try {
    db.prepare(`
      INSERT INTO users (id, email, password_hash, name, learning_preferences)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      userId,
      email,
      passwordHash,
      name,
      learning_preferences ? JSON.stringify(learning_preferences) : null
    );

    // Generate JWT token
    const token = generateToken({ userId, email });

    logger.info('User registered successfully', { userId, email });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: userId,
        email,
        name,
        learning_preferences: learning_preferences || null,
      },
      token
    });
  } catch (error: any) {
    logError(error, { context: 'user_registration', email });
    throw new AppError('Failed to register user', 500);
  }
}));

/**
 * Login user
 * POST /api/auth/login
 */
router.post('/login', validate(loginSchema), asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Find user
  const user = db.prepare(`
    SELECT id, email, password_hash, name, learning_preferences
    FROM users
    WHERE email = ?
  `).get(email) as any;

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Compare password
  const passwordMatch = await comparePassword(password, user.password_hash);

  if (!passwordMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate JWT token
  const token = generateToken({ userId: user.id, email: user.email });

  logger.info('User logged in successfully', { userId: user.id, email });

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      learning_preferences: user.learning_preferences ? JSON.parse(user.learning_preferences) : null,
    },
    token
  });
}));

/**
 * Get current user profile
 * GET /api/auth/me
 */
router.get('/me', authMiddleware, asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new AppError('User not found', 404);
  }

  // Get user from database
  const user = db.prepare(`
    SELECT id, email, name, learning_preferences, created_at
    FROM users
    WHERE id = ?
  `).get(userId) as any;

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      learning_preferences: user.learning_preferences ? JSON.parse(user.learning_preferences) : null,
      created_at: user.created_at
    }
  });
}));

/**
 * Update user profile
 * PUT /api/auth/profile
 */
router.put('/profile', authMiddleware, validate(updateProfileSchema), asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { name, learning_preferences } = req.body;

  if (!userId) {
    throw new AppError('User not found', 404);
  }

  // Update user
  try {
    db.prepare(`
      UPDATE users
      SET name = COALESCE(?, name),
          learning_preferences = COALESCE(?, learning_preferences),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name,
      learning_preferences ? JSON.stringify(learning_preferences) : undefined,
      userId
    );

    // Get updated user
    const updatedUser = db.prepare(`
      SELECT id, email, name, learning_preferences, updated_at
      FROM users
      WHERE id = ?
    `).get(userId) as any;

    logger.info('User profile updated', { userId });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        learning_preferences: updatedUser.learning_preferences ? JSON.parse(updatedUser.learning_preferences) : null,
        updated_at: updatedUser.updated_at
      }
    });
  } catch (error: any) {
    logError(error, { context: 'profile_update', userId });
    throw new AppError('Failed to update profile', 500);
  }
}));

/**
 * Logout (client-side token deletion)
 * POST /api/auth/logout
 */
router.post('/logout', authMiddleware, (req: AuthRequest, res: Response) => {
  res.json({
    message: 'Logout successful. Please delete the token on the client side.'
  });
});

export default router;
