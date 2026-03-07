import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema, ZodError } from 'zod';
import { AppError } from './error.middleware';

/**
 * Validation middleware factory
 * Validates request body, query, or params against a Zod schema
 */
export const validate = (
  schema: ZodSchema,
  source: 'body' | 'query' | 'params' = 'body'
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req[source];
      const validated = schema.parse(data);
      req[source] = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        next(
          new AppError(
            'Validation failed',
            400,
            { errors: errorMessages }
          )
        );
      } else {
        next(error);
      }
    }
  };
};

/**
 * Common validation schemas
 */

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  learning_preferences: z.object({
    learning_style: z.enum(['visual', 'auditory', 'kinesthetic', 'reading_writing']).optional(),
    pace: z.enum(['slow', 'medium', 'fast']).optional(),
    preferred_difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    interests: z.array(z.string()).optional(),
    goals: z.array(z.string()).optional(),
    available_time_per_week: z.number().optional(),
    preferred_session_duration: z.number().optional(),
  }).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  learning_preferences: z.object({
    learning_style: z.enum(['visual', 'auditory', 'kinesthetic', 'reading_writing']).optional(),
    pace: z.enum(['slow', 'medium', 'fast']).optional(),
    preferred_difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    interests: z.array(z.string()).optional(),
    goals: z.array(z.string()).optional(),
    available_time_per_week: z.number().optional(),
    preferred_session_duration: z.number().optional(),
  }).optional(),
});

// Workflow schemas
export const createWorkflowSchema = z.object({
  user_id: z.string().min(1, 'User ID is required'),
  user_intent: z.string().min(5, 'User intent must be at least 5 characters'),
  learning_goal: z.string().optional(),
  difficulty_level: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .optional()
    .default('intermediate'),
});

export const updateWorkflowSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed', 'failed']).optional(),
  current_node_id: z.string().optional(),
});

// Node schemas
export const nodeInputSchema = z.object({
  type: z.enum([
    'roadmap',
    'tutor_prompt_generator',
    'tutor',
    'practice',
    'evaluator',
    'mistake_analysis',
    'n8n_webhook',
  ]),
  input_data: z.record(z.any()),
  config: z.record(z.any()).optional(),
});

// Tutor session schemas
export const createTutorSessionSchema = z.object({
  subtopic_id: z.string().uuid('Invalid subtopic ID'),
  initial_prompt: z.string().min(1, 'Initial prompt is required').optional(),
});

export const tutorMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty'),
  context: z.record(z.any()).optional(),
});

// Practice schemas
export const submitPracticeSchema = z.object({
  subtopic_id: z.string().uuid('Invalid subtopic ID'),
  user_answer: z.string().min(1, 'Answer cannot be empty'),
  problem_statement: z.string().optional(),
});

// Progress schemas
export const updateProgressSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed', 'struggling']),
  confidence_score: z.number().min(0).max(100).optional(),
  time_spent_seconds: z.number().min(0).optional(),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ID parameter schema
export const idParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

export const workflowNodeParamsSchema = z.object({
  id: z.string().uuid('Invalid Workflow ID'),
  nodeId: z.string().uuid('Invalid Node ID'),
});

/**
 * Type exports for use in route handlers
 */
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;
export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;
export type NodeInput = z.infer<typeof nodeInputSchema>;
export type CreateTutorSessionInput = z.infer<typeof createTutorSessionSchema>;
export type TutorMessageInput = z.infer<typeof tutorMessageSchema>;
export type SubmitPracticeInput = z.infer<typeof submitPracticeSchema>;
export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
