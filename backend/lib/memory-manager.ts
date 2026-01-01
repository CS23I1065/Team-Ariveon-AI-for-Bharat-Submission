import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { v4 as uuidv4 } from 'uuid';

/**
 * Interface for conversation session
 */
export interface ConversationSession {
  id: string;
  messages: BaseMessage[];
  createdAt: Date;
  lastActivity: Date;
  metadata?: Record<string, any>;
}

/**
 * In-memory storage for conversation sessions
 * In production, you might want to use Redis, MongoDB, or other persistent storage
 */
class MemoryStore {
  private sessions = new Map<string, ConversationSession>();
  private readonly maxSessions = 1000; // Limit memory usage
  private readonly sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  /**
   * Creates a new conversation session
   * @returns string - New session ID
   */
  createSession(): string {
    const sessionId = uuidv4();
    const now = new Date();
    
    this.sessions.set(sessionId, {
      id: sessionId,
      messages: [],
      createdAt: now,
      lastActivity: now
    });
    
    // Clean up old sessions if we're at the limit
    this.cleanup();
    
    return sessionId;
  }

  /**
   * Retrieves a conversation session
   * @param sessionId - The session ID
   * @returns ConversationSession | null
   */
  getSession(sessionId: string): ConversationSession | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    
    // Check if session has expired
    const now = new Date();
    if (now.getTime() - session.lastActivity.getTime() > this.sessionTimeout) {
      this.sessions.delete(sessionId);
      return null;
    }
    
    return session;
  }

  /**
   * Adds a message to a conversation session
   * @param sessionId - The session ID
   * @param message - The message to add
   * @returns boolean - Success status
   */
  addMessage(sessionId: string, message: BaseMessage): boolean {
    const session = this.getSession(sessionId);
    if (!session) return false;
    
    session.messages.push(message);
    session.lastActivity = new Date();
    
    // Limit message history to prevent memory bloat (keep last 50 messages)
    if (session.messages.length > 50) {
      session.messages = session.messages.slice(-50);
    }
    
    return true;
  }

  /**
   * Gets conversation history for a session
   * @param sessionId - The session ID
   * @param limit - Maximum number of messages to return
   * @returns BaseMessage[] - Array of messages
   */
  getHistory(sessionId: string, limit: number = 20): BaseMessage[] {
    const session = this.getSession(sessionId);
    if (!session) return [];
    
    return session.messages.slice(-limit);
  }

  /**
   * Clears a conversation session
   * @param sessionId - The session ID
   * @returns boolean - Success status
   */
  clearSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * Clean up expired sessions and enforce memory limits
   */
  private cleanup(): void {
    const now = new Date();
    const sessions = Array.from(this.sessions.entries());
    
    // Remove expired sessions
    sessions.forEach(([id, session]) => {
      if (now.getTime() - session.lastActivity.getTime() > this.sessionTimeout) {
        this.sessions.delete(id);
      }
    });
    
    // If still over limit, remove oldest sessions
    if (this.sessions.size > this.maxSessions) {
      const sortedSessions = sessions
        .sort(([, a], [, b]) => a.lastActivity.getTime() - b.lastActivity.getTime())
        .slice(0, this.sessions.size - this.maxSessions);
      
      sortedSessions.forEach(([id]) => this.sessions.delete(id));
    }
  }

  /**
   * Get session statistics
   * @returns object - Session statistics
   */
  getStats() {
    return {
      totalSessions: this.sessions.size,
      activeSessions: Array.from(this.sessions.values()).filter(
        session => new Date().getTime() - session.lastActivity.getTime() < this.sessionTimeout
      ).length
    };
  }
}

// Singleton instance for memory management
export const memoryStore = new MemoryStore();

/**
 * Helper functions for working with conversation memory
 */
export const ConversationMemory = {
  /**
   * Creates a new conversation session
   */
  createSession: (): string => memoryStore.createSession(),
  
  /**
   * Adds a human message to the conversation
   */
  addUserMessage: (sessionId: string, content: string): boolean => 
    memoryStore.addMessage(sessionId, new HumanMessage(content)),
  
  /**
   * Adds an AI message to the conversation
   */
  addAIMessage: (sessionId: string, content: string): boolean => 
    memoryStore.addMessage(sessionId, new AIMessage(content)),
  
  /**
   * Gets conversation history
   */
  getHistory: (sessionId: string, limit?: number): BaseMessage[] => 
    memoryStore.getHistory(sessionId, limit),
  
  /**
   * Clears a conversation session
   */
  clearSession: (sessionId: string): boolean => 
    memoryStore.clearSession(sessionId),
  
  /**
   * Gets memory statistics
   */
  getStats: () => memoryStore.getStats()
};