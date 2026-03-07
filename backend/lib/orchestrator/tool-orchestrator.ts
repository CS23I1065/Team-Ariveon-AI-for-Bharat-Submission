/**
 * Tool Orchestrator LLM
 * Analyzes user intent and generates personalized learning workflows
 */

import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { z } from 'zod';
import logger from '../../utils/logger';
import { UserWithParsed, LearningPreferences } from '../../types/user.types';
import { WorkflowManager } from '../workflow/workflow-manager';
import { WorkflowExecutor } from '../workflow/workflow-executor';
import { db } from '../../database/db';

// Workflow generation schema
const WorkflowGenerationSchema = z.object({
  topic: z.string().describe('The main topic to learn'),
  learningMode: z.enum(['guided', 'direct']).describe('Teaching approach based on user preference'),
  estimatedDays: z.number().min(1).max(365).describe('Estimated duration in days'),
  difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).describe('Starting difficulty level'),
  nodes: z.array(z.object({
    type: z.enum(['roadmap', 'tutor', 'practice', 'evaluator', 'mistake_analysis']),
    order: z.number(),
    config: z.record(z.any()).optional(),
  })).describe('Workflow nodes to execute'),
  rationale: z.string().describe('Why this workflow structure was chosen'),
});

type WorkflowGeneration = z.infer<typeof WorkflowGenerationSchema>;

export class ToolOrchestrator {
  private llm: ChatGoogleGenerativeAI | null = null;

  /**
   * Lazy initialization of LLM to avoid crashes on startup if API key is missing
   */
  private initializeLLM(): void {
    if (this.llm) return;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY environment variable is not set. Please add it to your .env file.'
      );
    }

    this.llm = new ChatGoogleGenerativeAI({
      apiKey,
      modelName: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      temperature: 0.3, // Lower temperature for more consistent workflow generation
      maxOutputTokens: 2048,
    });

    logger.info('Tool Orchestrator LLM initialized', {
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });
  }

  /**
   * Generate a learning workflow from user intent
   */
  async generateWorkflow(
    userId: string,
    userIntent: string,
    learningPreferences?: LearningPreferences
  ): Promise<{
    workflowId: string;
    generation: WorkflowGeneration;
  }> {
    try {
      logger.info('Generating workflow', { userId, userIntent });

      // Get user profile (optional - use defaults if not found)
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

      const prefs = learningPreferences || (user?.learning_preferences ? JSON.parse(user.learning_preferences) : {});

      // Generate workflow using LLM
      const generation = await this.analyzeIntent(userIntent, {
        name: user?.name || 'Learner',
        learning_style: prefs.learning_style,
        pace: prefs.pace,
        preferred_difficulty: prefs.preferred_difficulty,
        goals: prefs.goals,
      });

      // Create workflow in database
      const workflow = await WorkflowManager.createWorkflow({
        user_id: userId,
        user_intent: userIntent,
        difficulty_level: generation.difficultyLevel,
      });

      // Create workflow nodes
      for (const node of generation.nodes) {
        await WorkflowManager.createWorkflowNode(
          workflow.id,
          node.type,
          node.order,
          node.config
        );
      }

      // Update workflow with metadata
      await WorkflowManager.updateWorkflow(workflow.id, {
        metadata: {
          topic: generation.topic,
          learning_mode: generation.learningMode,
          estimated_days: generation.estimatedDays,
          rationale: generation.rationale,
          generated_at: new Date().toISOString(),
        },
      });

      // Execute roadmap node to generate subtopics
      const roadmapNode = generation.nodes.find(n => n.type === 'roadmap');
      if (roadmapNode) {
        try {
          logger.info('Executing roadmap node to generate subtopics', { workflowId: workflow.id });
          
          // Get the roadmap node from database
          const nodes = await WorkflowManager.getWorkflowNodes(workflow.id);
          const roadmapNodeId = nodes.find(n => n.node_type === 'roadmap')?.id;
          
          if (roadmapNodeId) {
            // Update node with input data
            await WorkflowManager.updateWorkflowNode(roadmapNodeId, {
              input_data: {
                topic: generation.topic,
                level: generation.difficultyLevel,
                duration: Math.ceil(generation.estimatedDays / 7), // Convert days to weeks (divide by 7)
              },
            });
            
            // Execute the node
            await WorkflowExecutor.executeNode(workflow.id, roadmapNodeId);
            logger.info('Roadmap node executed, subtopics generated', { workflowId: workflow.id });
          }
        } catch (error: any) {
          logger.error('Failed to execute roadmap node', { error: error.message, workflowId: workflow.id });
          // Don't fail the entire workflow creation, just log the error
        }
      }

      logger.info('Workflow generated successfully', {
        workflowId: workflow.id,
        topic: generation.topic,
        nodeCount: generation.nodes.length,
      });

      return {
        workflowId: workflow.id,
        generation,
      };
    } catch (error: any) {
      logger.error('Failed to generate workflow', {
        error: error.message,
        userId,
        userIntent,
      });
      throw error;
    }
  }

  /**
   * Analyze user intent and generate workflow structure
   */
  private async analyzeIntent(
    userIntent: string,
    userProfile: {
      name?: string;
      learning_style?: string;
      pace?: string;
      preferred_difficulty?: string;
      goals?: string[];
    }
  ): Promise<WorkflowGeneration> {
    const systemPrompt = `You are an expert learning path designer for an adaptive education platform.

Your job is to analyze a user's learning intent and design the optimal workflow structure by intelligently selecting and ordering the appropriate nodes.

User Profile:
- Name: ${userProfile.name || 'Student'}
- Learning Style: ${userProfile.learning_style || 'visual'}
- Pace: ${userProfile.pace || 'medium'}
- Preferred Difficulty: ${userProfile.preferred_difficulty || 'intermediate'}
- Goals: ${userProfile.goals?.join(', ') || 'General learning'}

Available Workflow Nodes:

1. **roadmap** - Generates a detailed learning roadmap with structured topics and subtopics

2. **tutor** - Interactive AI tutor that teaches concepts one subtopic at a time using adaptive pedagogy

3. **practice** - Generates practice problems and hands-on exercises to reinforce learning

4. **evaluator** - Evaluates user's practice attempts and provides detailed scores and feedback

5. **mistake_analysis** - Analyzes mistakes when performance is below expectations and creates remediation paths

Your Task:
Analyze the user's intent and their profile, then design the optimal workflow by:

1. **Selecting the right nodes** - Choose any combination of the 5 nodes that best serves the user's intent. You can use 1 node, all 5 nodes, or anything in between.

2. **Ordering them logically** - Arrange nodes in the sequence that makes most sense for the learning goal.

3. **Determining learning mode** - Choose "guided" (Socratic, exploratory) or "direct" (clear explanations, practical focus) based on the user's learning style and pace.

4. **Setting difficulty level** - Choose "beginner", "intermediate", or "advanced" based on the user's intent and preferred difficulty.

  5. **Estimating duration** - Provide a realistic time estimate in DAYS.
     - IF THE USER SPECIFIES A DURATION (e.g., "in a week", "2 months"), CONVERT IT TO DAYS (e.g., 7, 60).
     - If no duration is specified, estimate based on topic complexity.

6. **Configuring Nodes** - For each node, provide a 'config' object with relevant settings.
   - For 'roadmap': { "days": number } (Must match estimatedDays)
   - For 'practice': { "questionType": "objective" }
   - For 'tutor': { "learningMode": "guided" | "direct" }

Trust your judgment. Be creative. Focus on what the user is actually asking for.

Respond with a JSON object:
{
  "topic": "Clean topic name extracted from intent",
  "learningMode": "guided" or "direct",
  "estimatedDays": number,
  "difficultyLevel": "beginner" or "intermediate" or "advanced",
  "nodes": [
    { "type": "roadmap", "order": 1, "config": { "days": 30 } },
    { "type": "tutor", "order": 2, "config": { "learningMode": "guided" } },
    { "type": "practice", "order": 3, "config": { "questionType": "objective" } }
    // Include only the nodes needed for this specific intent
  ],
  "rationale": "Explain your reasoning: Why these specific nodes? Why this order? How does it match the user's intent?"
}

Be creative and thoughtful in your node selection. Trust your judgment.`;

    const userMessage = `User Intent: "${userIntent}"

Analyze this intent and design an optimal workflow with the RIGHT nodes (not all nodes, just the ones needed).`;

    try {
      // Initialize LLM on first use
      this.initializeLLM();

      const response = await this.llm!.invoke([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ]);

      // Parse JSON response
      const content = response.content.toString();
      const jsonMatch = content.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from LLM response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      const validated = WorkflowGenerationSchema.parse(parsed);

      logger.info('Workflow analysis complete', {
        topic: validated.topic,
        nodeCount: validated.nodes.length,
        nodes: validated.nodes.map(n => n.type).join(' → '),
        rationale: validated.rationale,
      });

      return validated;
    } catch (error: any) {
      logger.error('Failed to analyze intent', { error: error.message });

      // Fallback to default workflow
      return this.getDefaultWorkflow(userIntent);
    }
  }

  /**
   * Fallback default workflow if LLM fails
   */
  private getDefaultWorkflow(userIntent: string): WorkflowGeneration {
    // Extract topic from intent (simple heuristic)
    const topic = userIntent
      .replace(/i want to learn|teach me|help me learn|learn/gi, '')
      .trim()
      .slice(0, 100);

    // Simple heuristics for node selection
    const intent = userIntent.toLowerCase();
    const nodes: WorkflowGeneration['nodes'] = [];
    let order = 1;

    // Check intent keywords
    const wantsComprehensive = intent.includes('learn') || intent.includes('course') || intent.includes('master');
    const wantsPractice = intent.includes('practice') || intent.includes('quiz') || intent.includes('test');
    const wantsExplanation = intent.includes('explain') || intent.includes('understand') || intent.includes('help');

    // Add roadmap for comprehensive learning
    if (wantsComprehensive) {
      nodes.push({ type: 'roadmap', order: order++, config: {} });
    }

    // Always add tutor unless it's practice-only
    if (!wantsPractice || wantsExplanation) {
      nodes.push({ type: 'tutor', order: order++, config: {} });
    }

    // Add practice if requested or for comprehensive learning
    if (wantsPractice || wantsComprehensive) {
      nodes.push({ type: 'practice', order: order++, config: {} });
      nodes.push({ type: 'evaluator', order: order++, config: {} });
      nodes.push({ type: 'mistake_analysis', order: order++, config: {} });
    }

    // If no nodes matched, default to tutor only
    if (nodes.length === 0) {
      nodes.push({ type: 'tutor', order: 1, config: {} });
    }

    return {
      topic: topic || 'Programming Basics',
      learningMode: 'guided',
      estimatedDays: wantsComprehensive ? 60 : 14,
      difficultyLevel: 'intermediate',
      nodes,
      rationale: `Fallback workflow based on keyword analysis. Selected ${nodes.length} nodes: ${nodes.map(n => n.type).join(', ')}`,
    };
  }

  /**
   * Re-generate workflow for remediation after mistake analysis
   */
  async generateRemediationWorkflow(
    workflowId: string,
    weakConcepts: string[],
    mistakeContext: any[]
  ): Promise<void> {
    try {
      logger.info('Generating remediation workflow', { workflowId, weakConcepts });

      const workflow = await WorkflowManager.getWorkflowById(workflowId);

      // Create new tutor node for remediation
      const remediationNode = await WorkflowManager.createWorkflowNode(
        workflowId,
        'tutor',
        999, // High order number for remediation nodes
        {
          mode: 'remediation',
          weak_concepts: weakConcepts,
          mistake_context: mistakeContext,
        }
      );

      // Update workflow to point to remediation node
      await WorkflowManager.updateWorkflow(workflowId, {
        current_node_id: remediationNode.id,
        status: 'in_progress',
      });

      logger.info('Remediation workflow created', {
        workflowId,
        remediationNodeId: remediationNode.id,
      });
    } catch (error: any) {
      logger.error('Failed to generate remediation workflow', {
        error: error.message,
        workflowId,
      });
      throw error;
    }
  }
}

// Export singleton instance
export const toolOrchestrator = new ToolOrchestrator();