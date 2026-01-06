import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { SystemMessage, HumanMessage, AIMessage, BaseMessage } from '@langchain/core/messages';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { RunnableSequence } from '@langchain/core/runnables';
import { loadSystemPrompt, formatSystemPrompt } from './prompt-loader';
import { ConversationMemory } from './memory-manager';

/**
 * Configuration for the AI agent
 */
export interface AgentConfig {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  topK?: number;
}

/**
 * Response from the AI agent
 */
export interface AgentResponse {
  content: string;
  sessionId: string;
  messageCount: number;
  timestamp: Date;
}

/**
 * LangChain AI Agent with Google Gemini integration
 */
export class LangChainAgent {
  private llm: ChatGoogleGenerativeAI;
  private systemPrompt: string = '';
  private chain: RunnableSequence<any, any> | null = null;
  private initialized: boolean = false;

  constructor(config: AgentConfig = {}) {
    // Validate API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }

    // Initialize Google Gemini LLM with configuration
    this.llm = new ChatGoogleGenerativeAI({
      apiKey,
      modelName: config.model || process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      temperature: config.temperature || parseFloat(process.env.TEMPERATURE || '0.7'),
      maxOutputTokens: config.maxTokens || parseInt(process.env.MAX_TOKENS || '8192'),
      topP: config.topP || 0.8,
      topK: config.topK || 40,
    });
  }

  /**
   * Initializes the agent with system prompt and chain setup
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Load system prompt from JSON configuration
      const promptConfig = await loadSystemPrompt();
      this.systemPrompt = formatSystemPrompt(promptConfig);

      // Create the chat prompt template with system message and conversation history
      const promptTemplate = ChatPromptTemplate.fromMessages([
        ["system", "{system_prompt}"],
        new MessagesPlaceholder("history"),
        ["human", "{input}"]
      ]);

      // Create the processing chain
      this.chain = RunnableSequence.from([
        {
          input: (input: any) => input.input,
          history: (input: any) => input.history,
          system_prompt: (input: any) => input.system_prompt,
        },
        promptTemplate,
        this.llm,
      ]);

      this.initialized = true;
      console.log('LangChain agent initialized successfully');
    } catch (error) {
      console.error('Failed to initialize LangChain agent:', error);
      throw new Error('Agent initialization failed');
    }
  }

  /**
   * Processes a user message and returns AI response
   * @param input - User input message
   * @param sessionId - Conversation session ID (optional)
   * @param systemPrompt - Optional system prompt override
   * @param externalHistory - Optional external conversation history
   * @returns Promise<AgentResponse> - AI response with session information
   */
  async processMessage(
    input: string,
    sessionId?: string,
    systemPrompt?: string,
    externalHistory?: BaseMessage[]
  ): Promise<AgentResponse> {
    // Ensure agent is initialized
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.chain) {
      throw new Error('Agent chain not properly initialized');
    }

    // Create or use existing session
    const currentSessionId = sessionId || ConversationMemory.createSession();

    try {
      // Get conversation history (use external if provided, otherwise memory)
      const history = externalHistory || ConversationMemory.getHistory(currentSessionId, 20);

      // Use provided system prompt or fallback to default
      const promptToUse = systemPrompt || this.systemPrompt;

      // Process the input through the LangChain chain
      const response = await this.chain.invoke({
        input: input.trim(),
        history: history,
        system_prompt: promptToUse
      });

      // Extract content from the response
      const content = typeof response.content === 'string'
        ? response.content
        : response.content?.toString() || 'Sorry, I encountered an error processing your request.';

      // Update memory only if not using external history (or update both?)
      // For now, we update memory to keep it in sync if used
      if (!externalHistory) {
        ConversationMemory.addUserMessage(currentSessionId, input);
        ConversationMemory.addAIMessage(currentSessionId, content);
      }

      // Get updated message count
      const updatedHistory = externalHistory
        ? [...externalHistory, new HumanMessage(input), new AIMessage(content)]
        : ConversationMemory.getHistory(currentSessionId);

      return {
        content,
        sessionId: currentSessionId,
        messageCount: updatedHistory.length,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Error processing message:', error);
      throw new Error('Failed to process your message. Please try again.');
    }
  }

  /**
   * Clears conversation history for a session
   * @param sessionId - Session ID to clear
   * @returns boolean - Success status
   */
  clearConversation(sessionId: string): boolean {
    return ConversationMemory.clearSession(sessionId);
  }

  /**
   * Gets conversation history for a session
   * @param sessionId - Session ID
   * @param limit - Maximum number of messages to return
   * @returns BaseMessage[] - Array of messages
   */
  getConversationHistory(sessionId: string, limit?: number): BaseMessage[] {
    return ConversationMemory.getHistory(sessionId, limit);
  }

  /**
   * Gets agent and memory statistics
   * @returns object - Statistics
   */
  getStats() {
    return {
      initialized: this.initialized,
      model: this.llm.modelName,
      memory: ConversationMemory.getStats()
    };
  }
}

// Singleton instance for the agent
let agentInstance: LangChainAgent | null = null;

/**
 * Gets or creates the singleton agent instance
 * @param config - Optional agent configuration
 * @returns LangChainAgent - The agent instance
 */
export async function getAgent(config?: AgentConfig): Promise<LangChainAgent> {
  if (!agentInstance) {
    agentInstance = new LangChainAgent(config);
    await agentInstance.initialize();
  }
  return agentInstance;
}