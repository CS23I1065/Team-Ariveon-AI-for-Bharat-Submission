/**
 * Workflow Executor
 * Executes workflow nodes in sequence and manages workflow lifecycle
 */

import { v4 as uuidv4 } from 'uuid';
import { db } from '../../database/db';
import { WorkflowManager } from './workflow-manager';
import { n8nClient } from '../n8n/webhook-client';
import { AppError } from '../../middleware/error.middleware';
import logger from '../../utils/logger';
import {
  WorkflowNode,
  WorkflowNodeWithParsed,
  NodeExecutionResult,
} from '../../types/workflow.types';
import { NodeType } from '../nodes/node-contracts';

export class WorkflowExecutor {
  /**
   * Start a workflow execution
   * This initiates the first node (typically roadmap generation)
   */
  static async startWorkflow(workflowId: string): Promise<{
    workflowId: string;
    currentNode: string;
    status: string;
  }> {
    try {
      logger.info('Starting workflow execution', { workflowId });

      // Get workflow
      const workflow = await WorkflowManager.getWorkflowById(workflowId);

      if (workflow.status !== 'pending') {
        throw new AppError(`Workflow is already ${workflow.status}`, 400);
      }

      // Get workflow nodes
      const nodes = await WorkflowManager.getWorkflowNodes(workflowId);

      if (nodes.length === 0) {
        throw new AppError('No nodes found in workflow', 400);
      }

      // Sort nodes by order
      nodes.sort((a, b) => a.order_index - b.order_index);

      // Update workflow status to in_progress
      await WorkflowManager.updateWorkflow(workflowId, {
        status: 'in_progress',
        current_node_id: nodes[0].id,
      });

      // Execute first node
      const result = await this.executeNode(workflowId, nodes[0].id);

      logger.info('Workflow started successfully', {
        workflowId,
        currentNode: nodes[0].node_type,
        result: result.success,
      });

      return {
        workflowId,
        currentNode: nodes[0].node_type,
        status: 'in_progress',
      };
    } catch (error: any) {
      logger.error('Failed to start workflow', {
        error: error.message,
        workflowId,
      });

      // Update workflow status to failed
      await WorkflowManager.updateWorkflow(workflowId, {
        status: 'failed',
      });

      throw error;
    }
  }

  /**
   * Execute a specific workflow node
   */
  static async executeNode(
    workflowId: string,
    nodeId: string
  ): Promise<NodeExecutionResult> {
    try {
      logger.info('Executing workflow node', { workflowId, nodeId });

      // Get node details
      const node = db
        .prepare('SELECT * FROM workflow_nodes WHERE id = ?')
        .get(nodeId) as WorkflowNode;

      if (!node) {
        throw new AppError('Node not found', 404);
      }

      // Update node status to in_progress
      db.prepare(
        'UPDATE workflow_nodes SET status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run('in_progress', nodeId);

      // Parse input data
      const inputData = node.input_data ? JSON.parse(node.input_data) : {};

      let outputData: any;
      let success = true;
      let errorMessage: string | undefined;

      try {
        // Execute based on node type
        switch (node.node_type) {
          case 'roadmap':
            outputData = await this.executeRoadmapNode(workflowId, inputData);
            break;

          case 'tutor_prompt_generator':
            outputData = await this.executeTutorPromptNode(workflowId, inputData);
            break;

          case 'practice':
            outputData = await this.executePracticeNode(workflowId, inputData);
            break;

          case 'evaluator':
            outputData = await this.executeEvaluatorNode(workflowId, inputData);
            break;

          case 'mistake_analysis':
            outputData = await this.executeMistakeAnalysisNode(workflowId, inputData);
            break;

          case 'tutor':
            outputData = await this.executeTutorNode(workflowId, inputData);
            break;

          default:
            throw new AppError(`Unknown node type: ${node.node_type}`, 400);
        }
      } catch (error: any) {
        success = false;
        errorMessage = error.message;
        logger.error('Node execution failed', {
          workflowId,
          nodeId,
          nodeType: node.node_type,
          error: error.message,
        });
      }

      // Update node with results
      db.prepare(`
        UPDATE workflow_nodes 
        SET status = ?, 
            output_data = ?, 
            completed_at = CURRENT_TIMESTAMP,
            error_message = ?
        WHERE id = ?
      `).run(
        success ? 'completed' : 'failed',
        outputData ? JSON.stringify(outputData) : null,
        errorMessage || null,
        nodeId
      );

      logger.info('Node execution completed', {
        workflowId,
        nodeId,
        success,
      });

      return {
        nodeId,
        nodeType: node.node_type,
        success,
        output: outputData,
        error: errorMessage,
      };
    } catch (error: any) {
      logger.error('Failed to execute node', {
        error: error.message,
        workflowId,
        nodeId,
      });
      throw error;
    }
  }

  /**
   * Execute roadmap generation node
   */
  private static async executeRoadmapNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing roadmap node', { workflowId });

    // Get workflow to extract user intent and metadata
    const workflow = await WorkflowManager.getWorkflowById(workflowId);

    const topic = inputData.topic || workflow.metadata?.topic || workflow.user_intent;
    const level = inputData.level || workflow.metadata?.difficulty_level || 'intermediate';
    const duration = inputData.duration || workflow.metadata?.estimated_weeks || 8;

    // Call n8n roadmap generator
    const roadmap = await n8nClient.generateRoadmap({
      topic,
      level,
      duration,
    });

    // Store roadmap in workflow
    await WorkflowManager.updateWorkflow(workflowId, {
      generated_roadmap: {
        title: topic,
        description: `Learning roadmap for ${topic}`,
        estimated_duration: `${duration} weeks`,
        difficulty_level: level,
        topics: [],
        total_topics: roadmap.roadmap.length,
        total_subtopics: 0,
        created_at: new Date().toISOString(),
      },
    });

    // Store subtopics in database
    logger.info('Storing subtopics in database', { totalWeeks: roadmap.roadmap.length });
    
    for (let i = 0; i < roadmap.roadmap.length; i++) {
      const week = roadmap.roadmap[i];
      const subtopicId = uuidv4();

      try {
        // Validate required fields
        if (!week.title || !week.concepts || !week.outcomes) {
          logger.error('Invalid week data, skipping', { 
            weekIndex: i, 
            week: week.week,
            hasTitle: !!week.title,
            hasConcepts: !!week.concepts,
            hasOutcomes: !!week.outcomes
          });
          continue;
        }

        db.prepare(`
          INSERT INTO subtopics (id, workflow_id, title, description, order_index, parent_topic, learning_objectives, estimated_duration_minutes, metadata)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          subtopicId,
          workflowId,
          week.title,
          Array.isArray(week.concepts) ? week.concepts.join(', ') : String(week.concepts),
          i + 1,
          topic,
          JSON.stringify(week.outcomes),
          60 * 7, // 7 hours per week
          JSON.stringify({
            week: week.week,
            difficulty: week.difficulty,
            concepts: week.concepts,
          })
        );

        logger.info('Subtopic stored successfully', { weekIndex: i, title: week.title });
      } catch (error: any) {
        logger.error('Failed to store subtopic', {
          error: error.message,
          weekIndex: i,
          week: week,
        });
        // Continue to try storing remaining weeks
        continue;
      }

      // Initialize progress for this subtopic
      try {
        const user = db
          .prepare('SELECT user_id FROM workflows WHERE id = ?')
          .get(workflowId) as any;

        if (user) {
          const progressId = uuidv4();
          db.prepare(`
            INSERT INTO progress (id, user_id, workflow_id, subtopic_id, status, confidence_score, time_spent_seconds)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).run(progressId, user.user_id, workflowId, subtopicId, 'not_started', 0, 0);
          
          logger.info('Progress record created', { subtopicId, weekIndex: i });
        }
      } catch (error: any) {
        logger.error('Failed to create progress record', {
          error: error.message,
          subtopicId,
          weekIndex: i,
        });
      }
    }

    logger.info('Roadmap stored successfully', {
      workflowId,
      subtopics: roadmap.roadmap.length,
    });

    return roadmap;
  }

  /**
   * Execute tutor prompt generator node
   */
  private static async executeTutorPromptNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing tutor prompt node', { workflowId });

    // Call n8n tutor prompt generator
    const result = await n8nClient.generateTutorPrompt(inputData);

    logger.info('Tutor prompt generated', { workflowId });

    return result;
  }

  /**
   * Execute practice generation node
   */
  private static async executePracticeNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing practice node', { workflowId });

    // Call n8n practice generator
    const result = await n8nClient.generatePractice(inputData);

    logger.info('Practice generated', {
      workflowId,
      questions: result.questions.length,
    });

    return result;
  }

  /**
   * Execute evaluator node
   */
  private static async executeEvaluatorNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing evaluator node', { workflowId });

    // Call n8n evaluator
    const result = await n8nClient.evaluateAnswers(inputData);

    logger.info('Evaluation completed', {
      workflowId,
      score: result.score,
      maxScore: result.max_score,
    });

    return result;
  }

  /**
   * Execute mistake analysis node
   */
  private static async executeMistakeAnalysisNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing mistake analysis node', { workflowId });

    // Call n8n mistake analyzer
    const result = await n8nClient.analyzeMistakes(inputData);

    logger.info('Mistake analysis completed', {
      workflowId,
      mistakes: result.analysis.length,
    });

    return result;
  }

  /**
   * Execute tutor node
   */
  private static async executeTutorNode(
    workflowId: string,
    inputData: any
  ): Promise<any> {
    logger.info('Executing tutor node', { workflowId });

    // Tutor node is interactive, so we just mark it as ready
    // The actual session is created/managed via /api/tutor endpoints

    return {
      status: 'ready',
      message: 'Tutor session ready to start'
    };
  }

  /**
   * Move to next node in workflow
   */
  static async moveToNextNode(workflowId: string): Promise<{
    nextNode: string | null;
    completed: boolean;
  }> {
    try {
      logger.info('Moving to next node', { workflowId });

      const workflow = await WorkflowManager.getWorkflowById(workflowId);
      const nodes = await WorkflowManager.getWorkflowNodes(workflowId);

      // Sort nodes by order
      nodes.sort((a, b) => a.order_index - b.order_index);

      // Find current node index
      const currentIndex = nodes.findIndex(
        (n) => n.id === workflow.current_node_id
      );

      if (currentIndex === -1) {
        throw new AppError('Current node not found', 404);
      }

      // Check if there's a next node
      if (currentIndex + 1 >= nodes.length) {
        // No more nodes, workflow is complete
        await WorkflowManager.updateWorkflow(workflowId, {
          status: 'completed',
          current_node_id: undefined,
        });

        logger.info('Workflow completed', { workflowId });

        return {
          nextNode: null,
          completed: true,
        };
      }

      // Move to next node
      const nextNode = nodes[currentIndex + 1];
      await WorkflowManager.updateWorkflow(workflowId, {
        current_node_id: nextNode.id,
      });

      // Execute next node
      await this.executeNode(workflowId, nextNode.id);

      logger.info('Moved to next node', {
        workflowId,
        nextNode: nextNode.node_type,
      });

      return {
        nextNode: nextNode.node_type,
        completed: false,
      };
    } catch (error: any) {
      logger.error('Failed to move to next node', {
        error: error.message,
        workflowId,
      });
      throw error;
    }
  }

  /**
   * Get workflow execution status
   */
  static async getExecutionStatus(workflowId: string): Promise<{
    workflowId: string;
    status: string;
    currentNode: string | null;
    completedNodes: number;
    totalNodes: number;
    progress: number;
  }> {
    const workflow = await WorkflowManager.getWorkflowById(workflowId);
    const nodes = await WorkflowManager.getWorkflowNodes(workflowId);

    const completedNodes = nodes.filter(
      (n) => n.status === 'completed'
    ).length;

    return {
      workflowId,
      status: workflow.status,
      currentNode: workflow.current_node_id,
      completedNodes,
      totalNodes: nodes.length,
      progress: nodes.length > 0 ? (completedNodes / nodes.length) * 100 : 0,
    };
  }
}
