/**
 * Workflow Routes
 * Endpoints for workflow management
 */

import express, { Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import { validate, createWorkflowSchema, updateWorkflowSchema, idParamSchema, paginationSchema } from '../middleware/validation.middleware';
import { WorkflowManager } from '../lib/workflow/workflow-manager';
import { toolOrchestrator } from '../lib/orchestrator/tool-orchestrator';
import { listTemplates } from '../lib/orchestrator/workflow-templates';
import logger, { logWorkflow } from '../utils/logger';

const router = express.Router();

// All workflow routes require authentication
router.use(authMiddleware);

/**
 * Generate workflow using Tool Orchestrator LLM
 * POST /api/workflows/generate
 */
router.post(
  '/generate',
  validate(createWorkflowSchema),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { user_intent, learning_goal } = req.body;

    // Generate workflow using LLM
    const { workflowId, generation } = await toolOrchestrator.generateWorkflow(
      userId,
      user_intent
    );

    // Get the complete workflow
    const workflow = await WorkflowManager.getWorkflowById(workflowId);

    logWorkflow('generated', workflowId, userId);

    res.status(201).json({
      message: 'Workflow generated successfully',
      workflow,
      generation: {
        topic: generation.topic,
        learningMode: generation.learningMode,
        estimatedWeeks: generation.estimatedWeeks,
        difficultyLevel: generation.difficultyLevel,
        rationale: generation.rationale,
        nodeCount: generation.nodes.length,
      },
    });
  })
);

/**
 * Get available workflow templates
 * GET /api/workflows/templates
 */
router.get(
  '/templates',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const templates = listTemplates();

    res.json({
      templates,
    });
  })
);

/**
 * Create new workflow (manual creation without LLM)
 * POST /api/workflows
 */
router.post(
  '/',
  validate(createWorkflowSchema),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { user_intent, learning_goal, difficulty_level } = req.body;

    const workflow = await WorkflowManager.createWorkflow({
      user_id: userId,
      user_intent,
      learning_goal,
      difficulty_level,
    });

    logWorkflow('created', workflow.id, userId);

    res.status(201).json({
      message: 'Workflow created successfully',
      workflow,
    });
  })
);

/**
 * Get all workflows for current user
 * GET /api/workflows
 */
router.get(
  '/',
  validate(paginationSchema, 'query'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const workflows = await WorkflowManager.getWorkflowsByUserId(
      userId,
      Number(limit),
      offset
    );

    res.json({
      workflows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: workflows.length,
      },
    });
  })
);

/**
 * Get workflow summaries for current user
 * GET /api/workflows/summaries
 */
router.get(
  '/summaries',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const summaries = await WorkflowManager.getWorkflowSummaries(userId);

    res.json({
      summaries,
    });
  })
);

/**
 * Get workflow by ID
 * GET /api/workflows/:id
 */
router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const workflow = await WorkflowManager.getWorkflowById(id);

    // Verify ownership
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    res.json({
      workflow,
    });
  })
);

/**
 * Get workflow progress
 * GET /api/workflows/:id/progress
 */
router.get(
  '/:id/progress',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    const progress = await WorkflowManager.getWorkflowProgress(id, userId);

    res.json({
      progress,
    });
  })
);

/**
 * Get workflow nodes
 * GET /api/workflows/:id/nodes
 */
router.get(
  '/:id/nodes',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    const nodes = await WorkflowManager.getWorkflowNodes(id);

    res.json({
      nodes,
    });
  })
);

/**
 * Update workflow
 * PUT /api/workflows/:id
 */
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateWorkflowSchema),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    const updatedWorkflow = await WorkflowManager.updateWorkflow(id, req.body);

    logWorkflow('updated', id, userId);

    res.json({
      message: 'Workflow updated successfully',
      workflow: updatedWorkflow,
    });
  })
);

/**
 * Delete workflow
 * DELETE /api/workflows/:id
 */
router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    await WorkflowManager.deleteWorkflow(id);

    logWorkflow('deleted', id, userId);

    res.json({
      message: 'Workflow deleted successfully',
    });
  })
);

export default router;
