import { promises as fs } from 'fs';
import path from 'path';

/**
 * Interface for system prompt configuration
 */
export interface SystemPromptConfig {
  role: string;
  content: string;
  personality: {
    traits: string[];
    tone: string;
  };
  capabilities: {
    knowledge_areas: string[];
    interaction_style: string;
  };
  guidelines: string[];
  conversation_settings: {
    max_context_length: number;
    temperature: number;
    maintain_memory: boolean;
  };
}

/**
 * Loads the system prompt configuration from JSON file
 * @returns Promise<SystemPromptConfig> - The parsed system prompt configuration
 * @throws Error if file cannot be read or parsed
 */
export async function loadSystemPrompt(): Promise<SystemPromptConfig> {
  try {
    const promptPath = path.join(process.cwd(), 'config', 'system-prompt.json');
    const promptData = await fs.readFile(promptPath, 'utf-8');
    const config: SystemPromptConfig = JSON.parse(promptData);
    
    // Validate required fields
    if (!config.role || !config.content) {
      throw new Error('Invalid system prompt configuration: missing role or content');
    }
    
    return config;
  } catch (error) {
    console.error('Error loading system prompt:', error);
    throw new Error('Failed to load system prompt configuration');
  }
}

/**
 * Formats the system prompt for LangChain usage
 * @param config - The system prompt configuration
 * @returns string - Formatted system prompt
 */
export function formatSystemPrompt(config: SystemPromptConfig): string {
  const { content, personality, capabilities, guidelines } = config;
  
  let prompt = content + '\n\n';
  
  // Add personality traits
  if (personality?.traits?.length > 0) {
    prompt += `Personality traits: ${personality.traits.join(', ')}\n`;
    prompt += `Communication tone: ${personality.tone}\n\n`;
  }
  
  // Add capabilities
  if (capabilities?.knowledge_areas?.length > 0) {
    prompt += `Knowledge areas: ${capabilities.knowledge_areas.join(', ')}\n`;
    prompt += `Interaction style: ${capabilities.interaction_style}\n\n`;
  }
  
  // Add guidelines
  if (guidelines?.length > 0) {
    prompt += 'Guidelines:\n';
    guidelines.forEach((guideline, index) => {
      prompt += `${index + 1}. ${guideline}\n`;
    });
  }
  
  return prompt.trim();
}