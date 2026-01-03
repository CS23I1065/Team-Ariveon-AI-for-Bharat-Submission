/**
 * N8n Webhook Client
 * Calls n8n workflows via webhooks for all nodes
 */

import axios, { AxiosInstance } from 'axios';
import logger from '../../utils/logger';

/**
 * N8n Webhook Client
 * Handles all webhook calls to n8n workflows
 */
export class N8nWebhookClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook';
    
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 60000, // 60 seconds for LLM calls
      headers: {
        'Content-Type': 'application/json',
      },
    });

    logger.info('N8n Webhook Client initialized', {
      baseUrl: this.baseUrl,
    });
  }

  /**
   * Node 1: Roadmap Generator
   * Generates a comprehensive learning roadmap
   */
  async generateRoadmap(input: {
    topic: string;
    level: string;
    duration: number; // weeks
  }): Promise<{
    roadmap: Array<{
      week: number;
      title: string;
      concepts: string[];
      outcomes: string[];
      difficulty: string;
    }>;
  }> {
    try {
      logger.info('Calling n8n Node 1: Roadmap Generator', {
        topic: input.topic,
        level: input.level,
        duration: input.duration,
      });

      const response = await this.client.post('/gen-found', {
        topic: input.topic,
        level: input.level,
        duration: input.duration,
      });

      logger.info('Roadmap generated successfully', {
        weeks: response.data.roadmap?.length || 0,
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to generate roadmap', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Roadmap generation failed: ${error.message}`);
    }
  }

  /**
   * Node 2.0: Tutor Prompt Generator
   * Generates dynamic tutor prompts based on context
   */
  async generateTutorPrompt(input: {
    user_profile: {
      name: string;
      level: string;
      learning_style: 'guided' | 'direct';
      urgency: 'low' | 'medium' | 'high';
    };
    current_lesson: {
      topic: string;
      outcome: string;
      roadmap_step: number;
    };
    mistake_context?: Array<{
      id: number;
      mistake_type: 'conceptual' | 'misunderstanding' | 'careless' | 'knowledge_gap';
      revision_focus: string;
    }>;
  }): Promise<{ prompt: string }> {
    try {
      logger.info('Calling n8n Node 2.0: Tutor Prompt Generator', {
        topic: input.current_lesson.topic,
        learning_style: input.user_profile.learning_style,
      });

      const response = await this.client.post('/tutor-prompt-generator', input);

      logger.info('Tutor prompt generated successfully', {
        promptLength: response.data.prompt?.length || 0,
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to generate tutor prompt', {
        error: error.message,
        response: error.response?.data,
      });
      
      // Fallback to default prompt
      return this.getFallbackTutorPrompt(input);
    }
  }

  /**
   * Node 3: Practice Generator
   * Generates practice questions or quizzes
   */
  async generatePractice(input: {
    topic: string;
    covered_units: string[];
    learning_depth: 'basic' | 'intermediate' | 'advanced';
    test_mode: 'practice' | 'quiz';
    num_questions: number;
  }): Promise<{
    type: 'practice' | 'quiz';
    questions: Array<{
      id: number;
      question: string;
      question_type?: string;
      options?: string[];
      correct_option?: number;
      difficulty: string;
    }>;
  }> {
    try {
      logger.info('Calling n8n Node 3: Practice Generator', {
        topic: input.topic,
        test_mode: input.test_mode,
        num_questions: input.num_questions,
      });

      const response = await this.client.post('/practice-generator', input);

      logger.info('Practice generated successfully', {
        questions: response.data.questions?.length || 0,
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to generate practice', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Practice generation failed: ${error.message}`);
    }
  }

  /**
   * Node 4: Evaluator
   * Evaluates user answers and provides scores
   */
  async evaluateAnswers(input: {
    topic: string;
    covered_units: string[];
    learning_depth: string;
    test_mode: string;
    questions: Array<{
      id: number;
      question: string;
      options?: string[];
      correct_option?: number;
    }>;
    user_answers: Array<{
      id: number;
      answer: string | number;
    }>;
  }): Promise<{
    score: number;
    max_score: number;
    results: Array<{
      id: number;
      marks_awarded: number;
      max_marks: number;
      verdict: 'correct' | 'partial' | 'incorrect';
    }>;
  }> {
    try {
      logger.info('Calling n8n Node 4: Evaluator', {
        topic: input.topic,
        num_questions: input.questions.length,
      });

      const response = await this.client.post('/evaluator', input);

      logger.info('Evaluation completed successfully', {
        score: response.data.score,
        max_score: response.data.max_score,
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to evaluate answers', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Evaluation failed: ${error.message}`);
    }
  }

  /**
   * Node 5: Mistake Analysis
   * Analyzes mistakes and suggests remediation
   */
  async analyzeMistakes(input: {
    topic: string;
    questions: Array<{
      id: number;
      type: string;
      question: string;
      options?: string[];
      correct_option?: number;
    }>;
    user_answers: Array<{
      id: number;
      answer: string | number;
    }>;
  }): Promise<{
    analysis: Array<{
      id: number;
      mistake_type: 'conceptual' | 'misunderstanding' | 'careless' | 'knowledge_gap';
      diagnosis: string;
      revision_focus: string;
    }>;
  }> {
    try {
      logger.info('Calling n8n Node 5: Mistake Analysis', {
        topic: input.topic,
        num_questions: input.questions.length,
      });

      const response = await this.client.post('/mistake-analysis', input);

      logger.info('Mistake analysis completed successfully', {
        mistakes: response.data.analysis?.length || 0,
      });

      return response.data;
    } catch (error: any) {
      logger.error('Failed to analyze mistakes', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Mistake analysis failed: ${error.message}`);
    }
  }

  /**
   * Fallback tutor prompt if n8n is unavailable
   */
  private getFallbackTutorPrompt(input: any): { prompt: string } {
    const { current_lesson, user_profile } = input;
    
    return {
      prompt: `You are a ${user_profile.level} level tutor teaching ${current_lesson.topic}.

Learning outcome: ${current_lesson.outcome}

Teaching style: ${user_profile.learning_style === 'guided' 
  ? 'Use Socratic method - explain one small part, then ask a probing question. Avoid long lectures.' 
  : 'Provide direct, concise explanations with examples. Include a summary table at the end.'}

${input.mistake_context?.length > 0 
  ? `IMPORTANT: The student made a ${input.mistake_context[0].mistake_type} mistake regarding: ${input.mistake_context[0].revision_focus}. Address this first before teaching the new topic.`
  : ''}

Start teaching now.`,
    };
  }
}

// Export singleton instance
export const n8nClient = new N8nWebhookClient();
