/**
 * Workflow Routes
 * Endpoints for workflow management
 */

import express, { Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, AppError } from '../middleware/error.middleware';
import { validate, createWorkflowSchema, updateWorkflowSchema, idParamSchema, paginationSchema, workflowNodeParamsSchema } from '../middleware/validation.middleware';
import { WorkflowManager } from '../lib/workflow/workflow-manager';
import { WorkflowExecutor } from '../lib/workflow/workflow-executor';
import { toolOrchestrator } from '../lib/orchestrator/tool-orchestrator';
import { listTemplates } from '../lib/orchestrator/workflow-templates';
import logger, { logWorkflow } from '../utils/logger';

const router = express.Router();

// Helper functions for node visualization
function getNodeLabel(nodeType: string): string {
  const labels: Record<string, string> = {
    roadmap: 'Generate Roadmap',
    tutor_prompt_generator: 'Prepare Tutor',
    tutor: 'Interactive Learning',
    practice: 'Practice Problems',
    evaluator: 'Evaluate Performance',
    mistake_analysis: 'Analyze Mistakes',
  };
  return labels[nodeType] || nodeType;
}

function getNodeDescription(nodeType: string, generation: any): string {
  const descriptions: Record<string, string> = {
    roadmap: `Create a structured ${generation.estimatedWeeks}-week learning roadmap for ${generation.topic}`,
    tutor_prompt_generator: `Generate personalized tutor prompts based on ${generation.learningMode} learning style`,
    tutor: `Interactive AI tutor sessions to teach concepts step-by-step`,
    practice: `Practice problems to reinforce understanding`,
    evaluator: `Automated evaluation of practice attempts`,
    mistake_analysis: `Deep analysis of mistakes and remediation planning`,
  };
  return descriptions[nodeType] || '';
}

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

    // Get the complete workflow with nodes
    const workflow = await WorkflowManager.getWorkflowById(workflowId);
    const workflowNodes = await WorkflowManager.getWorkflowNodes(workflowId);

    logWorkflow('generated', workflowId, userId);

    // Return workflow with detailed node information for visualization
    res.status(201).json({
      message: 'Workflow generated successfully',
      workflow,
      nodes: workflowNodes.map(node => ({
        id: node.id,
        type: node.node_type,
        order: node.order_index,
        status: node.status,
        config: node.input_data,
        label: getNodeLabel(node.node_type),
        description: getNodeDescription(node.node_type, generation),
      })),
      generation: {
        metadata: {
          topic: generation.topic,
          learning_mode: generation.learningMode,
          estimated_days: generation.estimatedDays,
          rationale: generation.rationale,
          generated_at: new Date().toISOString(),
        },
        nodeCount: generation.nodes.length,
        nodes: generation.nodes,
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

/**
 * Update workflow node configuration
 * PUT /api/workflows/:id/nodes/:nodeId
 */
router.put(
  '/:id/nodes/:nodeId',
  validate(workflowNodeParamsSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id, nodeId } = req.params;
    const { config } = req.body;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    // Update node configuration
    await WorkflowManager.updateWorkflowNode(nodeId, {
      input_data: config,
    });

    const updatedNode = await WorkflowManager.getWorkflowNodeById(nodeId);

    res.json({
      message: 'Node configuration updated',
      node: updatedNode,
    });
  })
);

/**
 * Start workflow execution
 * POST /api/workflows/:id/start
 */
router.post(
  '/:id/start',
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

    const result = await WorkflowExecutor.startWorkflow(id);

    logWorkflow('started', id, userId);

    res.json({
      message: 'Workflow execution started',
      ...result,
    });
  })
);

/**
 * Execute specific workflow node
 * POST /api/workflows/:id/nodes/:nodeId/execute
 */
router.post(
  '/:id/nodes/:nodeId/execute',
  validate(workflowNodeParamsSchema, 'params'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.userId;
    const { id, nodeId } = req.params;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    // Verify ownership
    const workflow = await WorkflowManager.getWorkflowById(id);
    if (workflow.user_id !== userId) {
      throw new AppError('Unauthorized access to workflow', 403);
    }

    const result = await WorkflowExecutor.executeNode(id, nodeId);

    res.json({
      message: 'Node executed',
      result,
    });
  })
);

/**
 * Move to next node in workflow
 * POST /api/workflows/:id/next
 */
router.post(
  '/:id/next',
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

    const result = await WorkflowExecutor.moveToNextNode(id);

    res.json({
      message: result.completed ? 'Workflow completed' : 'Moved to next node',
      ...result,
    });
  })
);

/**
 * Get workflow execution status
 * GET /api/workflows/:id/status
 */
router.get(
  '/:id/status',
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

    const status = await WorkflowExecutor.getExecutionStatus(id);

    res.json(status);
  })
);

export default router;
