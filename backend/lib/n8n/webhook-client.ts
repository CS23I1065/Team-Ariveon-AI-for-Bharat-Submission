/**
 * Agents API Client
 * Calls agents.py endpoints for all AI agent functions
 */

import axios, { AxiosInstance } from 'axios';
import logger from '../../utils/logger';

/**
 * Agents API Client
 * Handles all calls to agents.py (replaces n8n webhooks)
 */
export class N8nWebhookClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.AGENTS_API_URL || 'http://localhost:8000';

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 60000, // 60 seconds for LLM calls
      headers: {
        'Content-Type': 'application/json',
      },
    });

    logger.info('Agents API Client initialized', {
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
      logger.info('Calling agents.py /gen-found: Roadmap Generator', {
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
      logger.info('Calling agents.py /tutor-prompt-generator: Tutor Prompt Generator', {
        topic: input.current_lesson.topic,
        learning_style: input.user_profile.learning_style,
      });

      const response = await this.client.post('/tutor-prompt-generator', input);

      // Check if response contains valid data
      if (!response.data || typeof response.data !== 'object') {
        throw new Error('Invalid response from tutor prompt generator');
      }

      // Check for rate limit or error messages
      if (response.data.error) {
        throw new Error(`LLM Error: ${response.data.error}`);
      }

      if (response.data.message &&
        (response.data.message.includes('rate limit') ||
          response.data.message.includes('quota'))) {
        throw new Error('Rate limit exceeded. Please try again later.');
      }

      // The entire response is considered the prompt
      const prompt = response.data.prompt || JSON.stringify(response.data);

      logger.info('Tutor prompt generated successfully', {
        hasPrompt: !!response.data.prompt,
        responseSize: prompt.length,
      });

      return { prompt };
    } catch (error: any) {
      // Log specific error types
      if (error.message.includes('rate limit')) {
        logger.error('Rate limit exceeded for tutor prompt generation', {
          error: error.message,
        });
      } else {
        logger.error('Failed to generate tutor prompt', {
          error: error.message,
          response: error.response?.data,
        });
      }

      // Fallback to default prompt
      logger.warn('Using fallback tutor prompt');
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
      logger.info('Calling agents.py /practice-generator: Practice Generator', {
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
   * Node 4: Evaluator (Simplified version for practice submission)
   * Evaluates practice answers
   */
  async evaluatePractice(input: {
    topic: string;
    test_mode?: 'practice' | 'quiz';
    questions: Array<{
      question: string;
      user_answer: string;
      correct_answer?: string;
    }>;
  }): Promise<{
    score: number;
    max_score: number;
    overall_feedback?: string;
    strengths?: string[];
    weaknesses?: string[];
    suggestions?: string[];
    results: Array<{
      score: number;
      is_correct: boolean;
      feedback: string;
      correct_answer?: string;
    }>;
  }> {
    try {
      logger.info('Calling agents.py /evaluator: Evaluator (Practice)', {
        topic: input.topic,
        num_questions: input.questions.length,
      });

      // Transform to match agents.py format
      const n8nInput = {
        topic: input.topic,
        covered_units: [input.topic],
        learning_depth: 'intermediate',
        test_mode: input.test_mode || 'practice',
        questions: input.questions.map((q, i) => ({
          id: i + 1,
          question: q.question,
          correct_option: 0,
        })),
        user_answers: input.questions.map((q, i) => ({
          id: i + 1,
          answer: q.user_answer,
        })),
      };

      const response = await this.client.post('/evaluator', n8nInput);

      // Transform response to expected format
      const results = input.questions.map((q, i) => ({
        score: response.data.results?.[i]?.verdict === 'correct' ? 100 : 0,
        is_correct: response.data.results?.[i]?.verdict === 'correct',
        feedback: `Question ${i + 1}: ${response.data.results?.[i]?.verdict || 'evaluated'}`,
        correct_answer: q.correct_answer || '',
      }));

      const score = results.filter(r => r.is_correct).length;
      const max_score = results.length;

      logger.info('Evaluation completed successfully', {
        score,
        max_score,
      });

      return {
        score,
        max_score,
        overall_feedback: `You scored ${score} out of ${max_score}`,
        strengths: [],
        weaknesses: [],
        suggestions: [],
        results,
      };
    } catch (error: any) {
      logger.error('Failed to evaluate practice', {
        error: error.message,
        response: error.response?.data,
      });
      throw new Error(`Evaluation failed: ${error.message}`);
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
      logger.info('Calling agents.py /evaluator: Evaluator', {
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
      logger.info('Calling agents.py /mistake-analysis: Mistake Analysis', {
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
   * Fallback tutor prompt if agents.py is unavailable
   */
  private getFallbackTutorPrompt(input: any): { prompt: string } {
    const { current_lesson, user_profile } = input;

    const topic = current_lesson?.topic || 'the current topic';
    const outcome = current_lesson?.outcome || 'understand the core concepts';
    const level = user_profile?.level || 'intermediate';
    const style = user_profile?.learning_style || 'guided';

    return {
      prompt: `You are a ${level} level tutor teaching ${topic}.

Learning outcome: ${outcome}

Teaching style: ${style === 'guided'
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
