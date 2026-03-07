/**
 * Workflow Manager
 * Handles CRUD operations and lifecycle management for workflows
 */

import { v4 as uuidv4 } from 'uuid';
import { db } from '../../database/mock-db';
import {
  Workflow,
  WorkflowWithParsed,
  WorkflowNode,
  WorkflowNodeWithParsed,
  CreateWorkflowInput,
  UpdateWorkflowInput,
  WorkflowProgress,
  WorkflowSummary,
  GeneratedRoadmap,
  WorkflowMetadata,
} from '../../types/workflow.types';
import { AppError } from '../../middleware/error.middleware';
import logger from '../../utils/logger';

export class WorkflowManager {
  /**
   * Create a new workflow
   */
  static async createWorkflow(input: CreateWorkflowInput): Promise<WorkflowWithParsed> {
    const { user_id, user_intent, learning_goal, difficulty_level, time_constraint, prior_knowledge } = input;

    const workflowId = uuidv4();
    const metadata: WorkflowMetadata = {
      learning_goal,
      difficulty_level: difficulty_level || 'intermediate',
      time_constraint,
      prior_knowledge,
    };

    try {
      db.prepare(`
        INSERT INTO workflows (id, user_id, user_intent, status, metadata)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        workflowId,
        user_id,
        user_intent,
        'pending',
        JSON.stringify(metadata)
      );

      logger.info('Workflow created', { workflowId, userId: user_id });

      return this.getWorkflowById(workflowId);
    } catch (error: any) {
      logger.error('Failed to create workflow', { error: error.message, stack: error.stack, userId: user_id });
      throw new AppError(`Failed to create workflow: ${error.message}`, 500);
    }
  }

  /**
   * Get workflow by ID with parsed JSON fields
   */
  static async getWorkflowById(workflowId: string): Promise<WorkflowWithParsed> {
    const workflow = db.prepare(`
      SELECT * FROM workflows WHERE id = ?
    `).get(workflowId) as Workflow | undefined;

    if (!workflow) {
      throw new AppError('Workflow not found', 404);
    }

    const subtopics = db.prepare(`
      SELECT * FROM subtopics WHERE workflow_id = ? ORDER BY order_index
    `).all(workflowId);

    return {
      ...this.parseWorkflow(workflow),
      subtopics,
    } as any;
  }

  /**
   * Get all workflows for a user
   */
  static async getWorkflowsByUserId(userId: string, limit = 20, offset = 0): Promise<WorkflowWithParsed[]> {
    const workflows = db.prepare(`
      SELECT * FROM workflows
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(userId, limit, offset) as Workflow[];

    return workflows.map(w => this.parseWorkflow(w));
  }

  /**
   * Get workflow summaries for a user
   */
  static async getWorkflowSummaries(userId: string): Promise<WorkflowSummary[]> {
    const workflows = db.prepare(`
      SELECT 
        w.id,
        w.user_intent,
        w.status,
        w.created_at,
        w.updated_at,
        COUNT(DISTINCT s.id) as total_topics,
        COUNT(DISTINCT CASE WHEN p.status = 'completed' THEN s.id END) as completed_topics
      FROM workflows w
      LEFT JOIN subtopics s ON s.workflow_id = w.id
      LEFT JOIN progress p ON p.subtopic_id = s.id AND p.user_id = w.user_id
      WHERE w.user_id = ?
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `).all(userId) as any[];

    return workflows.map(w => ({
      id: w.id,
      user_intent: w.user_intent,
      status: w.status,
      completion_percentage: w.total_topics > 0
        ? Math.round((w.completed_topics / w.total_topics) * 100)
        : 0,
      total_topics: w.total_topics,
      completed_topics: w.completed_topics,
      created_at: w.created_at,
      updated_at: w.updated_at,
    }));
  }

  /**
   * Update workflow
   */
  static async updateWorkflow(workflowId: string, update: UpdateWorkflowInput): Promise<WorkflowWithParsed> {
    const { status, current_node_id, generated_roadmap, metadata } = update;

    try {
      // Build dynamic update query
      const updates: string[] = [];
      const params: any[] = [];

      if (status) {
        updates.push('status = ?');
        params.push(status);
      }

      if (current_node_id !== undefined) {
        updates.push('current_node_id = ?');
        params.push(current_node_id);
      }

      if (generated_roadmap) {
        updates.push('generated_roadmap = ?');
        params.push(JSON.stringify(generated_roadmap));
      }

      if (metadata) {
        // Merge with existing metadata
        const existing = await this.getWorkflowById(workflowId);
        const mergedMetadata = { ...existing.metadata, ...metadata };
        updates.push('metadata = ?');
        params.push(JSON.stringify(mergedMetadata));
      }

      if (updates.length === 0) {
        return this.getWorkflowById(workflowId);
      }

      params.push(workflowId);

      db.prepare(`
        UPDATE workflows
        SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(...params);

      logger.info('Workflow updated', { workflowId, updates: Object.keys(update) });

      return this.getWorkflowById(workflowId);
    } catch (error: any) {
      logger.error('Failed to update workflow', { error: error.message, workflowId });
      throw new AppError('Failed to update workflow', 500);
    }
  }

  /**
   * Delete workflow and all related data
   */
  static async deleteWorkflow(workflowId: string): Promise<void> {
    try {
      // Foreign key constraints will cascade delete related records
      db.prepare('DELETE FROM workflows WHERE id = ?').run(workflowId);
      logger.info('Workflow deleted', { workflowId });
    } catch (error: any) {
      logger.error('Failed to delete workflow', { error: error.message, workflowId });
      throw new AppError('Failed to delete workflow', 500);
    }
  }

  /**
   * Get workflow progress
   */
  static async getWorkflowProgress(workflowId: string, userId: string): Promise<WorkflowProgress> {
    const progressData = db.prepare(`
      SELECT 
        COUNT(DISTINCT wn.id) as total_nodes,
        COUNT(DISTINCT CASE WHEN wn.status = 'completed' THEN wn.id END) as completed_nodes,
        COUNT(DISTINCT s.id) as total_subtopics,
        COUNT(DISTINCT CASE WHEN p.status = 'completed' THEN s.id END) as completed_subtopics,
        COALESCE(AVG(p.confidence_score), 0) as avg_confidence,
        COALESCE(SUM(p.time_spent_seconds), 0) as total_time_spent
      FROM workflows w
      LEFT JOIN workflow_nodes wn ON wn.workflow_id = w.id
      LEFT JOIN subtopics s ON s.workflow_id = w.id
      LEFT JOIN progress p ON p.subtopic_id = s.id AND p.user_id = w.user_id
      WHERE w.id = ? AND w.user_id = ?
    `).get(workflowId, userId) as any;

    const workflow = await this.getWorkflowById(workflowId);

    // Get current node index
    let currentNodeIndex = 0;
    if (workflow.current_node_id) {
      const currentNode = db.prepare(
        'SELECT order_index FROM workflow_nodes WHERE id = ?'
      ).get(workflow.current_node_id) as any;
      currentNodeIndex = currentNode?.order_index || 0;
    }

    const completionPercentage = progressData.total_subtopics > 0
      ? Math.round((progressData.completed_subtopics / progressData.total_subtopics) * 100)
      : 0;

    // Estimate remaining time based on average time per subtopic
    const avgTimePerSubtopic = progressData.completed_subtopics > 0
      ? progressData.total_time_spent / progressData.completed_subtopics
      : 0;
    const remainingSubtopics = progressData.total_subtopics - progressData.completed_subtopics;
    const estimatedTimeRemaining = avgTimePerSubtopic * remainingSubtopics;

    return {
      workflow_id: workflowId,
      total_nodes: progressData.total_nodes,
      completed_nodes: progressData.completed_nodes,
      current_node_index: currentNodeIndex,
      completion_percentage: completionPercentage,
      total_subtopics: progressData.total_subtopics,
      completed_subtopics: progressData.completed_subtopics,
      average_confidence_score: Math.round(progressData.avg_confidence),
      total_time_spent_seconds: progressData.total_time_spent,
      estimated_time_remaining_seconds: Math.round(estimatedTimeRemaining),
    };
  }

  /**
   * Parse workflow with JSON fields
   */
  private static parseWorkflow(workflow: Workflow): WorkflowWithParsed {
    return {
      ...workflow,
      generated_roadmap: workflow.generated_roadmap
        ? JSON.parse(workflow.generated_roadmap)
        : null,
      metadata: workflow.metadata
        ? JSON.parse(workflow.metadata)
        : null,
    };
  }

  /**
   * Create workflow node
   */
  static async createWorkflowNode(
    workflowId: string,
    nodeType: string,
    orderIndex: number,
    inputData?: Record<string, any>
  ): Promise<WorkflowNodeWithParsed> {
    const nodeId = uuidv4();

    try {
      db.prepare(`
        INSERT INTO workflow_nodes (id, workflow_id, node_type, order_index, input_data, status, retry_count)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        nodeId,
        workflowId,
        nodeType,
        orderIndex,
        inputData ? JSON.stringify(inputData) : null,
        'pending',
        0
      );

      logger.info('Workflow node created', { nodeId, workflowId, nodeType });

      return this.getWorkflowNodeById(nodeId);
    } catch (error: any) {
      logger.error('Failed to create workflow node', { error: error.message, workflowId });
      throw new AppError('Failed to create workflow node', 500);
    }
  }

  /**
   * Get workflow node by ID
   */
  static async getWorkflowNodeById(nodeId: string): Promise<WorkflowNodeWithParsed> {
    const node = db.prepare(`
      SELECT * FROM workflow_nodes WHERE id = ?
    `).get(nodeId) as WorkflowNode | undefined;

    if (!node) {
      throw new AppError('Workflow node not found', 404);
    }

    return this.parseWorkflowNode(node);
  }

  /**
   * Get all nodes for a workflow
   */
  static async getWorkflowNodes(workflowId: string): Promise<WorkflowNodeWithParsed[]> {
    const nodes = db.prepare(`
      SELECT * FROM workflow_nodes
      WHERE workflow_id = ?
      ORDER BY order_index ASC
    `).all(workflowId) as WorkflowNode[];

    return nodes.map(n => this.parseWorkflowNode(n));
  }

  /**
   * Update workflow node
   */
  static async updateWorkflowNode(
    nodeId: string,
    update: {
      status?: string;
      input_data?: Record<string, any>;
      output_data?: Record<string, any>;
      error_message?: string;
      started_at?: string;
      completed_at?: string;
      retry_count?: number;
    }
  ): Promise<WorkflowNodeWithParsed> {
    try {
      const updates: string[] = [];
      const params: any[] = [];

      if (update.status) {
        updates.push('status = ?');
        params.push(update.status);
      }

      if (update.input_data) {
        updates.push('input_data = ?');
        params.push(JSON.stringify(update.input_data));
      }

      if (update.output_data) {
        updates.push('output_data = ?');
        params.push(JSON.stringify(update.output_data));
      }

      if (update.error_message !== undefined) {
        updates.push('error_message = ?');
        params.push(update.error_message);
      }

      if (update.started_at !== undefined) {
        updates.push('started_at = ?');
        params.push(update.started_at);
      }

      if (update.completed_at !== undefined) {
        updates.push('completed_at = ?');
        params.push(update.completed_at);
      }

      if (update.retry_count !== undefined) {
        updates.push('retry_count = ?');
        params.push(update.retry_count);
      }

      if (updates.length === 0) {
        return this.getWorkflowNodeById(nodeId);
      }

      params.push(nodeId);

      db.prepare(`
        UPDATE workflow_nodes
        SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(...params);

      logger.info('Workflow node updated', { nodeId, updates: Object.keys(update) });

      return this.getWorkflowNodeById(nodeId);
    } catch (error: any) {
      logger.error('Failed to update workflow node', { error: error.message, nodeId });
      throw new AppError('Failed to update workflow node', 500);
    }
  }

  /**
   * Parse workflow node with JSON fields
   */
  private static parseWorkflowNode(node: WorkflowNode): WorkflowNodeWithParsed {
    return {
      ...node,
      input_data: node.input_data ? JSON.parse(node.input_data) : null,
      output_data: node.output_data ? JSON.parse(node.output_data) : null,
    };
  }
}
